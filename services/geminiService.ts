import { GoogleGenAI, Type } from "@google/genai";
import { SmishingReport, AnalysisResponse, GroundingSource } from "../types";

const apiKey = process.env.API_KEY;
const ai = new GoogleGenAI({ apiKey: apiKey });

/**
 * Fallback function to perform basic heuristic analysis when AI service is unavailable.
 * Checks for keywords, link patterns, and formatting anomalies.
 */
const performHeuristicAnalysis = (text: string): AnalysisResponse => {
  const lowerText = text.toLowerCase();
  let riskScore = 0;
  const triggers: string[] = [];
  
  // 1. Keyword Analysis
  const suspiciousKeywords = [
    "urgent", "immediately", "act now", "suspended", "verify", "account",
    "winner", "prize", "free", "gift", "delivery", "failed", "attempt",
    "bank", "alert", "compromised", "unauthorized", "limited time", "expires",
    "irs", "tax", "refund", "password", "login"
  ];
  
  suspiciousKeywords.forEach(keyword => {
    if (lowerText.includes(keyword)) {
      triggers.push(keyword);
      riskScore += 10;
    }
  });

  // 2. Link Analysis
  // Simple regex to find URLs
  const urlRegex = /(https?:\/\/[^\s]+)|(www\.[^\s]+)|([a-zA-Z0-9-]+\.[a-zA-Z0-9-]+\/[^\s]+)/;
  const match = text.match(urlRegex);
  const url = match ? match[0] : "None";
  
  let isSuspiciousLink = false;
  let domainTrust: 'Verified' | 'Neutral' | 'Suspicious' | 'Malicious' = 'Neutral';
  let hasHttps = false;
  let isShortener = false;
  let isIpAddress = false;
  let hasTyposquatting = false; 

  if (url !== "None") {
    riskScore += 20; // Presence of link increases risk
    
    hasHttps = url.toLowerCase().startsWith("https");
    if (!hasHttps && url.toLowerCase().startsWith("http")) {
      riskScore += 10; // HTTP is riskier
    }

    // IP Address check
    const ipRegex = /(\d{1,3}\.){3}\d{1,3}/;
    if (ipRegex.test(url)) {
      isIpAddress = true;
      riskScore += 40;
      domainTrust = 'Malicious';
    }

    // Common shorteners
    const shorteners = ["bit.ly", "goo.gl", "tinyurl.com", "t.co", "is.gd", "buff.ly", "owl.ly"];
    if (shorteners.some(s => url.toLowerCase().includes(s))) {
      isShortener = true;
      riskScore += 15;
      domainTrust = 'Suspicious';
    }
  }

  // 3. Special Character/Format Analysis
  // Check for excessive capitalization
  const upperCaseCount = text.replace(/[^A-Z]/g, "").length;
  if (text.length > 0 && (upperCaseCount / text.length) > 0.4) {
    riskScore += 10;
  }
  
  // Check for excessive exclamation marks
  if ((text.match(/!/g) || []).length > 2) {
    riskScore += 5;
  }

  // Cap Score
  riskScore = Math.min(riskScore, 100);

  // Determine Level
  let riskLevel: 'SAFE' | 'SUSPICIOUS' | 'DANGEROUS' = 'SAFE';
  if (riskScore >= 70) riskLevel = 'DANGEROUS';
  else if (riskScore >= 30) riskLevel = 'SUSPICIOUS';

  return {
    report: {
      riskScore,
      riskLevel,
      triggers,
      isSaleReal: false, // Cannot verify without AI/Search
      verificationDetails: "Unable to verify claims online due to connection issues. Analysis is based on message patterns only.",
      linkAnalysis: {
        url,
        isSuspicious: isSuspiciousLink || riskScore > 50,
        domainTrust,
        technicalChecks: {
          hasHttps,
          isShortener,
          hasTyposquatting,
          isIpAddress
        },
        details: url !== "None" 
          ? `Link detected: ${url}. ${isShortener ? "Uses URL shortener." : ""} ${isIpAddress ? "Uses direct IP address." : ""} Heuristic analysis suggests caution.` 
          : "No links detected in the message."
      },
      summary: "OFFLINE/FALLBACK MODE: AI services are currently unavailable. This report is generated using heuristic pattern matching. Proceed with caution."
    },
    groundingSources: []
  };
};

export const analyzeSmishing = async (text: string): Promise<AnalysisResponse> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview', // Using Pro for better reasoning and search capabilities
      contents: `
        Analyze the following SMS text for a potential smishing (SMS phishing) attack:
        "${text}"

        1. Identify psychological triggers used (Urgency, Scarcity, Fear, Authority, Greed, Curiosity, Trust, Obligation, Excitement, Confusion).
        2. Use Google Search to verify if any claims (like sales, limited stock, urgent bank alerts) are currently real/valid.
        
        3. PERFORM DETAILED TECHNICAL LINK ANALYSIS on any URL found in the text:
           - Extract the URL.
           - Check for **Typosquatting** (e.g., "amaz0n.com" vs "amazon.com").
           - Identify **URL Shorteners** (bit.ly, tinyurl, etc.) which hide the true destination.
           - check if the URL uses an **IP Address** instead of a domain name.
           - Check protocol for **HTTPS** (or lack thereof).
           - Estimate the **Domain Trust** based on the sender's claim vs the actual link (e.g., Claiming to be Netflix but linking to 'netflix-verify-account.com' is Malicious).
           - If no URL is found, mark as "None".

        4. Provide a risk score (0-100) and a risk level.
      `,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            riskScore: { type: Type.INTEGER, description: "0 is safe, 100 is definitely a scam" },
            riskLevel: { type: Type.STRING, enum: ["SAFE", "SUSPICIOUS", "DANGEROUS"] },
            triggers: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "List of psychological triggers found"
            },
            isSaleReal: { type: Type.BOOLEAN, description: "True if the sale/event is verified as legitimate via search" },
            verificationDetails: { type: Type.STRING, description: "Explanation of the fact-check results" },
            linkAnalysis: {
              type: Type.OBJECT,
              properties: {
                url: { type: Type.STRING, description: "The specific URL found in the text, or 'None'" },
                isSuspicious: { type: Type.BOOLEAN, description: "Is the link itself suspicious?" },
                domainTrust: { type: Type.STRING, enum: ["Verified", "Neutral", "Suspicious", "Malicious"] },
                technicalChecks: {
                  type: Type.OBJECT,
                  properties: {
                    hasHttps: { type: Type.BOOLEAN },
                    isShortener: { type: Type.BOOLEAN },
                    hasTyposquatting: { type: Type.BOOLEAN },
                    isIpAddress: { type: Type.BOOLEAN }
                  },
                  required: ["hasHttps", "isShortener", "hasTyposquatting", "isIpAddress"]
                },
                details: { type: Type.STRING, description: "Detailed narrative analysis of the link structure and safety" }
              },
              required: ["url", "isSuspicious", "domainTrust", "technicalChecks", "details"]
            },
            summary: { type: Type.STRING, description: "A concise executive summary of the threat" }
          },
          required: ["riskScore", "riskLevel", "triggers", "isSaleReal", "verificationDetails", "linkAnalysis", "summary"]
        }
      }
    });

    const jsonText = response.text || "{}";
    const report = JSON.parse(jsonText) as SmishingReport;

    // Extract grounding chunks if available to show sources
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    const sources: GroundingSource[] = [];
    
    if (groundingChunks) {
      groundingChunks.forEach(chunk => {
        if (chunk.web?.uri) {
          sources.push({
            title: chunk.web.title,
            uri: chunk.web.uri
          });
        }
      });
    }

    return {
      report,
      groundingSources: sources
    };

  } catch (error) {
    console.warn("AI Analysis failed, switching to heuristic fallback:", error);
    // Return heuristic analysis instead of throwing
    return performHeuristicAnalysis(text);
  }
};