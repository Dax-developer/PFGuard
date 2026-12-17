const API_BASE =
  import.meta.env.VITE_API_URL || "https://ue2p0x4aze.execute-api.us-east-1.amazonaws.com";

async function parseError(resp, fallback) {
  try {
    const data = await resp.json();
    return data.detail || fallback;
  } catch {
    return fallback;
  }
}

export async function uploadAndAnalyze(file, onStage) {
  if (!file.name.toLowerCase().endsWith(".pdf")) {
    throw new Error("Please upload a valid PDF file (.pdf).");
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("PDF file size must be 5 MB or less.");
  }

  onStage?.("uploading");
  const urlResp = await fetch(`${API_BASE}/upload-url`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ filename: file.name }),
  });
  if (!urlResp.ok) {
    throw new Error(await parseError(urlResp, "Failed to request S3 upload URL."));
  }
  const { upload_url, s3_key } = await urlResp.json();

  const putResp = await fetch(upload_url, {
    method: "PUT",
    headers: { "Content-Type": "application/pdf" },
    body: file,
  });
  if (!putResp.ok) {
    throw new Error("Direct upload to Amazon S3 failed. Please retry.");
  }

  onStage?.("analyzing");
  const analyzeResp = await fetch(`${API_BASE}/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ s3_key }),
  });
  if (!analyzeResp.ok) {
    throw new Error(await parseError(analyzeResp, "Failed to analyze passbook PDF."));
  }
  return analyzeResp.json();
}

export async function analyzeSample(sampleName, onStage) {
  onStage?.("analyzing");
  const resp = await fetch(`${API_BASE}/analyze-sample`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sample_name: sampleName }),
  });
  if (!resp.ok) {
    throw new Error(await parseError(resp, "Failed to run sample audit."));
  }
  return resp.json();
}

export async function generateEmail(payload) {
  const resp = await fetch(`${API_BASE}/generate-email`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!resp.ok) {
    throw new Error(await parseError(resp, "Failed to generate HR email."));
  }
  return resp.json();
}
