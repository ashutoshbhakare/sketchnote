import React, { useState, useEffect } from "react";
import { 
  Database, Cloud, Server, CheckCircle, XCircle, RefreshCw, 
  Settings, HelpCircle, ArrowRight, AlertCircle, FileUp, Info, List
} from "lucide-react";

interface GcsConfig {
  bucketName: string;
  projectId: string;
  autoUploadOnPublish: boolean;
  isConfigured: boolean;
}

interface AdminGcsSettingsProps {
  onRefreshDB: () => Promise<void>;
  userName: string;
}

export default function AdminGcsSettings({ onRefreshDB, userName }: AdminGcsSettingsProps) {
  const [config, setConfig] = useState<GcsConfig>({
    bucketName: "",
    projectId: "",
    autoUploadOnPublish: true,
    isConfigured: false
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const [statusMsg, setStatusMsg] = useState<{ type: "success" | "error" | "info" | ""; text: string }>({ type: "", text: "" });
  const [syncResults, setSyncResults] = useState<{ total: number; success: number; failed: number; skipped: number; details: string[] } | null>(null);

  useEffect(() => {
    fetchGcsConfig();
  }, []);

  const fetchGcsConfig = async () => {
    setLoading(true);
    try {
      const r = await fetch("/api/gcs/config");
      if (r.ok) {
        const data = await r.json();
        if (data.success && data.config) {
          setConfig(data.config);
        }
      }
    } catch (e: any) {
      console.error("Failed to load GCS config", e);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg({ type: "", text: "" });
    try {
      const r = await fetch("/api/gcs/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...config, username: userName })
      });
      const data = await r.json();
      if (r.ok && data.success) {
        setConfig(data.config);
        setStatusMsg({ type: "success", text: "GCS configuration updated and saved!" });
        await onRefreshDB();
      } else {
        throw new Error(data.error || "Failed to save configuration");
      }
    } catch (err: any) {
      setStatusMsg({ type: "error", text: err.message || "An error occurred saving configuration." });
    } finally {
      setSaving(false);
    }
  };

  const handleTestConnection = async () => {
    setTesting(true);
    setStatusMsg({ type: "info", text: "Testing access permissions for GCS bucket..." });
    try {
      const r = await fetch("/api/gcs/test-connection", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bucketName: config.bucketName })
      });
      const data = await r.json();
      if (r.ok && data.success) {
        setStatusMsg({ 
          type: "success", 
          text: `Connection verified! Access to bucket "${config.bucketName}" is active.` 
        });
        setConfig(prev => ({ ...prev, isConfigured: true }));
      } else {
        throw new Error(data.error || "Connection test failed.");
      }
    } catch (err: any) {
      setStatusMsg({ 
        type: "error", 
        text: `Bucket Access Failed: ${err.message}. Please verify the bucket exists and permissions are configured.` 
      });
    } finally {
      setTesting(false);
    }
  };

  const handleMigrateAll = async () => {
    if (!config.bucketName) {
      setStatusMsg({ type: "error", text: "Please save a valid bucket name before running migration." });
      return;
    }
    if (!confirm(`Are you sure you want to migrate all existing sketchnotes into GCS?\n\nThis will parse all local/remote images of existing sketchnotes, upload them directly to bucket "${config.bucketName}", and rewrite their source URLs.`)) {
      return;
    }

    setSyncing(true);
    setStatusMsg({ type: "info", text: "Migrating drawing elements into Google Cloud Storage..." });
    setSyncResults(null);

    try {
      const r = await fetch("/api/gcs/sync-all", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: userName })
      });
      const data = await r.json();
      if (r.ok && data.success) {
        setSyncResults(data.results);
        setStatusMsg({ 
          type: "success", 
          text: `Migration finished! Successfully migrated ${data.results.success} drawings to GCS.` 
        });
        await onRefreshDB();
      } else {
        throw new Error(data.error || "Migration failed.");
      }
    } catch (err: any) {
      setStatusMsg({ type: "error", text: `Migration aborted: ${err.message}` });
    } finally {
      setSyncing(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center bg-white border border-slate-200 rounded-2xl font-mono text-xs animate-pulse">
        Fetching storage configurations...
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 select-none" id="gcs-integration-console">
      {/* Left Column: Form Settings (7/12 cols) */}
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col justify-between min-h-[480px]">
        <div className="space-y-6">
          <div className="pb-3 border-b border-slate-100 flex justify-between items-center">
            <div>
              <h4 className="text-xs font-mono font-extrabold uppercase tracking-wider text-slate-750 flex items-center gap-2">
                <Cloud className="w-4 h-4 text-indigo-500" />
                <span>Google Cloud Storage Integration</span>
              </h4>
              <p className="text-[10px] text-slate-400 font-mono mt-0.5">Offload base64 drawings dynamically to scalable enterprise GCS buckets</p>
            </div>
            
            <span className={`text-[9px] font-mono font-extrabold py-1 px-2.5 rounded-full border ${
              config.isConfigured 
                ? "bg-emerald-50 text-emerald-700 border-emerald-150" 
                : "bg-slate-50 text-slate-500 border-slate-150"
            }`}>
              {config.isConfigured ? "● GCS Connected" : "○ GCS Standby"}
            </span>
          </div>

          <form onSubmit={handleSaveConfig} className="space-y-4 text-xs">
            {/* Bucket Input */}
            <div className="space-y-1.5">
              <label className="block text-slate-500 font-mono font-bold uppercase text-[9px]">GCS Bucket Name *</label>
              <input
                type="text"
                required
                value={config.bucketName}
                onChange={(e) => setConfig(prev => ({ ...prev, bucketName: e.target.value.trim() }))}
                placeholder="e.g. unnati-sketchnote-vault-bucket"
                className="w-full text-xs font-mono rounded-lg border border-slate-250 p-2.5 bg-white outline-none focus:ring-1 focus:ring-indigo-500"
              />
              <p className="text-[9px] text-slate-400 leading-normal">The unique Google Cloud Storage bucket where images and PDFs are hosted.</p>
            </div>

            {/* Optional Project ID */}
            <div className="space-y-1.5">
              <label className="block text-slate-500 font-mono font-bold uppercase text-[9px]">Google Cloud Project ID (Optional)</label>
              <input
                type="text"
                value={config.projectId}
                onChange={(e) => setConfig(prev => ({ ...prev, projectId: e.target.value.trim() }))}
                placeholder="e.g. my-gcp-project-12345"
                className="w-full text-xs font-mono rounded-lg border border-slate-250 p-2.5 bg-white outline-none focus:ring-1 focus:ring-indigo-500"
              />
              <p className="text-[9px] text-slate-400 leading-normal">Used if bucket creation is requested. Falls back automatically to Application Default credentials.</p>
            </div>

            {/* Auto upload checkbox */}
            <div className="flex items-start gap-2 pt-2">
              <input
                type="checkbox"
                id="auto-upload-cb"
                checked={config.autoUploadOnPublish}
                onChange={(e) => setConfig(prev => ({ ...prev, autoUploadOnPublish: e.target.checked }))}
                className="mt-0.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <div className="space-y-0.5">
                <label htmlFor="auto-upload-cb" className="text-slate-700 font-mono font-bold text-[10px] uppercase cursor-pointer">
                  Auto Upload on Publish
                </label>
                <p className="text-[9px] text-slate-400 leading-normal">
                  When enabled, any new drawing published through the Smart Uploader is instantly written to GCS, saving a clean GCS public URL in the catalog.
                </p>
              </div>
            </div>

            {/* Buttons row */}
            <div className="pt-4 border-t border-slate-100 flex gap-2">
              <button
                type="submit"
                disabled={saving}
                className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-450 text-white font-mono text-xs font-bold py-2.5 px-5 rounded-xl shadow-md transition cursor-pointer flex items-center gap-1.5"
              >
                {saving ? "Saving..." : "Save Settings"}
              </button>
              
              {config.bucketName && (
                <button
                  type="button"
                  onClick={handleTestConnection}
                  disabled={testing}
                  className="bg-slate-100 hover:bg-slate-150 border border-slate-200 text-slate-700 font-mono text-xs font-bold py-2.5 px-5 rounded-xl transition cursor-pointer"
                >
                  {testing ? "Testing Access..." : "Test Connection"}
                </button>
              )}
            </div>
          </form>

          {/* Migration Panel */}
          <div className="bg-slate-50 border border-slate-150 rounded-xl p-4.5 space-y-3 mt-4">
            <div className="flex justify-between items-center">
              <div className="space-y-0.5">
                <h5 className="text-[11px] font-mono font-bold text-slate-750 uppercase">Sync Existing Sketchnotes</h5>
                <p className="text-[9.5px] text-slate-400 font-sans font-light">Upload all pre-existing drawings from database records into GCS.</p>
              </div>
              <button
                type="button"
                onClick={handleMigrateAll}
                disabled={syncing || !config.bucketName}
                className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:text-slate-400 text-white font-mono text-[10px] font-bold px-4 py-2 rounded-lg shadow-xs transition flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncing ? "animate-spin" : ""}`} />
                <span>Migrate All to GCS</span>
              </button>
            </div>
          </div>
        </div>

        {/* Status notifications block */}
        <div className="mt-4">
          {statusMsg.text && (
            <div className={`p-3.5 border rounded-xl text-[10px] font-mono flex items-start gap-2.5 ${
              statusMsg.type === "success" ? "bg-emerald-50 border-emerald-200 text-emerald-800" :
              statusMsg.type === "error" ? "bg-red-50 border-red-200 text-red-700" :
              "bg-indigo-50 border-indigo-150 text-indigo-700"
            }`}>
              {statusMsg.type === "success" && <CheckCircle className="w-4 h-4 shrink-0" />}
              {statusMsg.type === "error" && <XCircle className="w-4 h-4 shrink-0" />}
              {statusMsg.type === "info" && <Info className="w-4 h-4 shrink-0 animate-pulse" />}
              <div className="space-y-0.5 leading-normal">
                <span className="font-bold">{statusMsg.type === "success" ? "Success:" : statusMsg.type === "error" ? "Error:" : "Status:"}</span>
                <p className="font-sans font-light">{statusMsg.text}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right Column: Instructions / Setup (5/12 cols) */}
      <div className="lg:col-span-5 flex flex-col gap-4">
        {/* Setup documentation */}
        <div className="bg-slate-900 text-white border border-slate-850 rounded-2xl p-5 shadow-sm space-y-4 text-xs font-mono">
          <div className="flex gap-2 items-center text-indigo-400 font-bold border-b border-white/5 pb-2">
            <Server className="w-4 h-4" />
            <span className="text-[10px] uppercase">Architectural Setup Guide</span>
          </div>

          <div className="space-y-3 font-sans font-light text-slate-300 leading-relaxed text-[11px]">
            <p>
              This full-stack application runs inside highly secure Google Cloud Run containers. Accessing Google Cloud Storage (GCS) is pre-integrated and completely seamless:
            </p>

            <div className="space-y-2 font-mono text-[9.5px] bg-white/5 p-3 rounded-lg border border-white/5 text-slate-400">
              <div className="font-bold text-slate-300 text-[10px] pb-1 border-b border-white/5">GCP Permissions Steps:</div>
              <p>1. Open Google Cloud Console</p>
              <p>2. Create GCS Bucket (Standard or Multi-region)</p>
              <p>3. Grant <strong>Storage Object Admin</strong> permission to the Cloud Run service account.</p>
              <p>4. Input the bucket name in the settings left panel.</p>
            </div>

            <p className="text-[10px] text-slate-400 italic">
              Note: If permissions are missing, uploads will error. This is normal and expected until your bucket permissions are active.
            </p>
          </div>
        </div>

        {/* Sync logs output panel */}
        {syncResults && (
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex-1 flex flex-col justify-between min-h-[220px]">
            <div className="space-y-3">
              <h5 className="text-[10px] font-mono font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <List className="w-4 h-4 text-indigo-500" />
                <span>Migration Sync Report</span>
              </h5>

              <div className="grid grid-cols-4 gap-2 text-center text-xs font-mono">
                <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                  <div className="text-[10px] text-slate-450 uppercase font-bold">Total</div>
                  <div className="text-sm font-extrabold text-slate-700">{syncResults.total}</div>
                </div>
                <div className="bg-emerald-50 p-2 rounded-lg border border-emerald-100 text-emerald-700">
                  <div className="text-[10px] text-emerald-400 uppercase font-bold">Sync'd</div>
                  <div className="text-sm font-extrabold">{syncResults.success}</div>
                </div>
                <div className="bg-red-50 p-2 rounded-lg border border-red-100 text-red-750">
                  <div className="text-[10px] text-red-400 uppercase font-bold">Failed</div>
                  <div className="text-sm font-extrabold">{syncResults.failed}</div>
                </div>
                <div className="bg-slate-100 p-2 rounded-lg border border-slate-150 text-slate-550">
                  <div className="text-[10px] text-slate-400 uppercase font-bold">Skip</div>
                  <div className="text-sm font-extrabold">{syncResults.skipped}</div>
                </div>
              </div>

              {/* Logs block */}
              <div className="border border-slate-150 rounded-xl p-2.5 max-h-[140px] overflow-y-auto bg-slate-50 text-[8.5px] font-mono space-y-1">
                {syncResults.details.map((log, idx) => (
                  <div key={idx} className={`p-1 rounded-sm border ${
                    log.includes("[SUCCESS]") ? "bg-emerald-50/50 border-emerald-100 text-emerald-700" :
                    log.includes("[FAILED]") ? "bg-red-50/50 border-red-100 text-red-700" :
                    "bg-slate-100 border-slate-200 text-slate-500"
                  }`}>
                    {log}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
