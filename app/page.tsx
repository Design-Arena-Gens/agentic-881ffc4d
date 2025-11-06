"use client";

import { useMemo, useState, type ChangeEvent } from "react";
import {
  buildWorkflow,
  defaultConfig,
  workflowConfigSchema,
  type WorkflowConfig
} from "@/lib/workflow";

const formatKeywordInput = (entries: WorkflowConfig["keywordResponses"]) =>
  entries.map((entry) => `${entry.keyword} => ${entry.response}`).join("\n");

const parseKeywordInput = (value: string) => {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [keyword, response] = line.split("=>").map((part) => part.trim());
      if (!keyword || !response) {
        throw new Error(
          `Invalid keyword line "${line}". Use "keyword => response" format.`
        );
      }
      return { keyword, response };
    });
};

type SchemaIssue = { path: (string | number)[]; message: string };

type EvaluationResult = {
  config: WorkflowConfig | null;
  keywordError: string | null;
  schemaError: SchemaIssue[] | null;
};

export default function Page() {
  const [formState, setFormState] = useState({
    workflowName: defaultConfig.workflowName,
    webhookPath: defaultConfig.webhookPath,
    verifyToken: defaultConfig.verifyToken,
    pageAccessToken: defaultConfig.pageAccessToken,
    appSecret: defaultConfig.appSecret ?? "",
    typingDelayMs: defaultConfig.typingDelayMs.toString(),
    defaultResponse: defaultConfig.defaultResponse,
    keywordInput: formatKeywordInput(defaultConfig.keywordResponses)
  });

  const [copied, setCopied] = useState(false);

  const evaluation = useMemo<EvaluationResult>(() => {
    try {
      const keywordResponses = parseKeywordInput(formState.keywordInput);

      const result = workflowConfigSchema.parse({
        workflowName: formState.workflowName,
        webhookPath: formState.webhookPath,
        verifyToken: formState.verifyToken,
        pageAccessToken: formState.pageAccessToken,
        typingDelayMs: Number(formState.typingDelayMs) || 0,
        defaultResponse: formState.defaultResponse,
        appSecret: formState.appSecret.trim().length
          ? formState.appSecret.trim()
          : undefined,
        keywordResponses
      });

      return { config: result, keywordError: null, schemaError: null };
    } catch (error) {
      if (error && typeof error === "object" && "issues" in error) {
        return {
          config: null,
          keywordError: null,
          schemaError: (error as { issues: SchemaIssue[] }).issues
        };
      }
      if (error instanceof Error) {
        return { config: null, keywordError: error.message, schemaError: null };
      }
      return {
        config: null,
        keywordError: "Unknown configuration error.",
        schemaError: null
      };
    }
  }, [formState]);

  const workflow = useMemo(() => {
    if (!evaluation.config) {
      return null;
    }
    return buildWorkflow(evaluation.config as WorkflowConfig);
  }, [evaluation]);

  const validationErrors = useMemo(() => {
    if (!evaluation.schemaError) {
      return [];
    }
    return evaluation.schemaError.map(
      (issue) => `${issue.path.join(".") || "field"}: ${issue.message}`
    );
  }, [evaluation]);

  const handleCopy = async () => {
    if (!workflow) return;
    await navigator.clipboard.writeText(workflow.pretty);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    if (!workflow) return;
    const blob = new Blob([workflow.pretty], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${formState.workflowName
      .toLowerCase()
      .replace(/\\s+/g, "-")}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const setValue =
    (field: keyof typeof formState) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setFormState((prev) => ({
        ...prev,
        [field]: event.target.value
      }));
    };

  return (
    <main className="app-shell">
      <section className="section">
        <div className="pill">
          <svg viewBox="0 0 24 24" fill="none">
            <path
              d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm3.71 13.71a1 1 0 0 1-1.42 0L12 13.41l-2.29 2.3a1 1 0 0 1-1.42-1.42L10.59 12 8.29 9.71a1 1 0 1 1 1.42-1.42L12 10.59l2.29-2.3a1 1 0 0 1 1.42 1.42L13.41 12l2.3 2.29a1 1 0 0 1 0 1.42Z"
              fill="currentColor"
            />
          </svg>
          n8n workflow generator
        </div>
        <h1 className="title">Facebook Messenger Automation Builder</h1>
        <p className="subtitle">
          Customize an import-ready n8n workflow that validates webhook
          signatures, responds to Messenger verification challenges, and sends
          smart auto replies with keyword routing.
        </p>
      </section>

      <section className="section info-card">
        <strong>How it works</strong>
        <ul style={{ margin: "0.75rem 0 0", paddingLeft: "1.2rem" }}>
          <li>Configure the webhook settings required by Facebook.</li>
          <li>Define keyword-based responses and a fallback reply.</li>
          <li>
            Download the generated JSON and import it into your n8n instance.
          </li>
          <li>
            Set the environment variables to keep your secrets outside the
            workflow file.
          </li>
        </ul>
      </section>

      <section className="section">
        <form>
          <div className="grid-two">
            <label>
              Workflow name
              <input
                value={formState.workflowName}
                onChange={setValue("workflowName")}
                placeholder="Facebook Messenger Auto Reply"
              />
            </label>
            <label>
              Webhook path
              <input
                value={formState.webhookPath}
                onChange={setValue("webhookPath")}
                placeholder="messenger/inbound"
              />
            </label>
          </div>
          <div className="grid-two">
            <label>
              Verify token
              <input
                value={formState.verifyToken}
                onChange={setValue("verifyToken")}
                placeholder="used during setup verification"
              />
            </label>
            <label>
              Page access token
              <input
                value={formState.pageAccessToken}
                onChange={setValue("pageAccessToken")}
                placeholder="EAABsbCS1i..."
              />
            </label>
          </div>
          <div className="grid-two">
            <label>
              App secret (optional, enables signature validation)
              <input
                value={formState.appSecret}
                onChange={setValue("appSecret")}
                placeholder="Facebook App Secret"
              />
            </label>
            <label>
              Typing delay (ms)
              <input
                type="number"
                min={0}
                max={10000}
                value={formState.typingDelayMs}
                onChange={setValue("typingDelayMs")}
              />
            </label>
          </div>
          <label>
            Default response message
            <textarea
              value={formState.defaultResponse}
              onChange={setValue("defaultResponse")}
              rows={4}
            />
          </label>
          <label>
            Keyword automation rules
            <textarea
              value={formState.keywordInput}
              onChange={setValue("keywordInput")}
              rows={5}
              placeholder="pricing => Check out our plans at https://example.com/pricing"
            />
          </label>
        </form>
        {(evaluation.keywordError || validationErrors.length > 0) && (
          <div
            style={{
              marginTop: "1rem",
              padding: "1rem",
              borderRadius: "12px",
              background: "#fee2e2",
              color: "#7f1d1d",
              border: "1px solid #fecaca"
            }}
          >
            <strong>Need attention:</strong>
            <ul style={{ margin: "0.75rem 0 0", paddingLeft: "1.2rem" }}>
              {evaluation.keywordError && <li>{evaluation.keywordError}</li>}
              {validationErrors.map((message) => (
                <li key={message}>{message}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {workflow && (
        <section className="section">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "1rem"
            }}
          >
            <h2 style={{ margin: 0 }}>Generated workflow JSON</h2>
            <div style={{ display: "flex", gap: "0.75rem" }}>
              <button type="button" onClick={handleCopy}>
                {copied ? "Copied!" : "Copy JSON"}
              </button>
              <button type="button" onClick={handleDownload}>
                Download
              </button>
            </div>
          </div>
          <div className="output-container">
            <pre>{workflow.pretty}</pre>
          </div>
        </section>
      )}

      {workflow && (
        <section className="section info-card">
          <strong>Environment configuration</strong>
          <p style={{ marginTop: "0.5rem", marginBottom: 0 }}>
            Set the following environment variables in n8n before activating the
            workflow.
          </p>
          <ul style={{ marginTop: "0.75rem", paddingLeft: "1.2rem" }}>
            {workflow.metadata.environment.map((variable) => (
              <li key={variable.key}>
                <code>{variable.key}</code> — {variable.description}
                {variable.example && (
                  <>
                    {" "}
                    (example: <code>{variable.example}</code>)
                  </>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
