import { useEffect, useState } from "react";
import {
  CheckCircleOutlined,
  CloudUploadOutlined,
  DeleteOutlined,
  DownloadOutlined,
  KeyOutlined,
  LockOutlined,
  PlusOutlined,
  SafetyCertificateOutlined,
} from "@ant-design/icons";
import {
  Alert as AntAlert,
  Button as AntButton,
  ConfigProvider,
  Divider,
  Input as AntInput,
  Modal,
  Popconfirm,
  Select,
  Space,
  Tabs as AntTabs,
  Tag,
  message,
  theme as antTheme,
} from "antd";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { publishKbToGitHub, verifyOwnerToken } from "@/lib/githubKbSync";
import type {
  CustomQAEntry,
  ExperienceEntry,
  ProjectEntry,
  TarunKnowledgeBase,
} from "@/types/kb";

interface OwnerKbStudioProps {
  open: boolean;
  onClose: () => void;
  kb: TarunKnowledgeBase;
  onApplyKb: (nextKb: TarunKnowledgeBase) => void;
  darkMode?: boolean;
}

const SESSION_TOKEN_KEY = "tarun_kb_gh_token";

export function OwnerKbStudio({ open, onClose, kb, onApplyKb, darkMode = false }: OwnerKbStudioProps) {
  const [token, setToken] = useState<string>(() => sessionStorage.getItem(SESSION_TOKEN_KEY) ?? "");
  const [verifying, setVerifying] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [verifiedUser, setVerifiedUser] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const [draft, setDraft] = useState<TarunKnowledgeBase>(kb);
  const [rawJson, setRawJson] = useState<string>("");
  const [jsonError, setJsonError] = useState<string | null>(null);

  // Quick-add form states
  const [newExp, setNewExp] = useState({
    company: "",
    role: "",
    period: "",
    location: "",
    summary: "",
    highlights: "",
    tech: "",
  });

  const [newProj, setNewProj] = useState<{
    name: string;
    year: string;
    category: ProjectEntry["category"];
    summary: string;
    tech: string;
    repoUrl: string;
    aliases: string;
  }>({
    name: "",
    year: String(new Date().getFullYear()),
    category: "AI & Agents",
    summary: "",
    tech: "",
    repoUrl: "",
    aliases: "",
  });

  const [newQA, setNewQA] = useState({
    topic: "",
    questions: "",
    keywords: "",
    answer: "",
  });

  useEffect(() => {
    if (open) {
      setDraft(kb);
      setRawJson(JSON.stringify(kb, null, 2));
      setJsonError(null);
    }
  }, [open, kb]);

  const syncDraft = (next: TarunKnowledgeBase) => {
    setDraft(next);
    setRawJson(JSON.stringify(next, null, 2));
    setJsonError(null);
  };

  const handleVerify = async () => {
    setVerifying(true);
    setAuthError(null);
    const res = await verifyOwnerToken(token);
    setVerifying(false);
    if (res.valid && res.login) {
      setVerifiedUser(res.login);
      sessionStorage.setItem(SESSION_TOKEN_KEY, token.trim());
      message.success(`Authenticated as ${res.login}`);
    } else {
      setVerifiedUser(null);
      setAuthError(res.error ?? "Authentication failed.");
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(SESSION_TOKEN_KEY);
    setToken("");
    setVerifiedUser(null);
  };

  const handleAddExperience = () => {
    if (!newExp.company.trim() || !newExp.role.trim()) {
      message.warning("Company and Role are required.");
      return;
    }
    const entry: ExperienceEntry = {
      id: `${newExp.company.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`,
      company: newExp.company.trim(),
      role: newExp.role.trim(),
      period: newExp.period.trim() || "Present",
      location: newExp.location.trim() || "India",
      summary: newExp.summary.trim(),
      highlights: newExp.highlights
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      tech: newExp.tech
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    };
    syncDraft({ ...draft, experience: [entry, ...draft.experience] });
    setNewExp({ company: "", role: "", period: "", location: "", summary: "", highlights: "", tech: "" });
    message.success("Added experience entry to draft.");
  };

  const handleAddProject = () => {
    if (!newProj.name.trim() || !newProj.summary.trim()) {
      message.warning("Project Name and Summary are required.");
      return;
    }
    const entry: ProjectEntry = {
      id: `${newProj.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`,
      name: newProj.name.trim(),
      year: newProj.year.trim() || String(new Date().getFullYear()),
      category: newProj.category,
      featured: true,
      summary: newProj.summary.trim(),
      details: [],
      tech: newProj.tech
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      repoUrl: newProj.repoUrl.trim() || undefined,
      aliases: [
        newProj.name.toLowerCase().trim(),
        ...newProj.aliases
          .split(",")
          .map((s) => s.trim().toLowerCase())
          .filter(Boolean),
      ],
    };
    syncDraft({ ...draft, projects: [entry, ...draft.projects] });
    setNewProj({
      name: "",
      year: String(new Date().getFullYear()),
      category: "AI & Agents",
      summary: "",
      tech: "",
      repoUrl: "",
      aliases: "",
    });
    message.success("Added project to draft.");
  };

  const handleAddQA = () => {
    if (!newQA.questions.trim() || !newQA.answer.trim()) {
      message.warning("Questions and Answer are required.");
      return;
    }
    const entry: CustomQAEntry = {
      id: `qa-${Date.now()}`,
      topic: newQA.topic.trim() || "general",
      questions: newQA.questions
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      keywords: newQA.keywords
        .split(",")
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean),
      answer: newQA.answer.trim(),
    };
    syncDraft({ ...draft, customQA: [entry, ...draft.customQA] });
    setNewQA({ topic: "", questions: "", keywords: "", answer: "" });
    message.success("Added Custom Q&A rule to draft.");
  };

  const handleApplyRawJson = () => {
    try {
      const parsed = JSON.parse(rawJson) as TarunKnowledgeBase;
      if (!parsed.profile || !Array.isArray(parsed.projects)) {
        setJsonError("JSON must contain 'profile' and 'projects' array.");
        return;
      }
      setDraft(parsed);
      setJsonError(null);
      onApplyKb(parsed);
      message.success("Applied JSON to live chat preview!");
    } catch (e) {
      setJsonError(e instanceof Error ? e.message : "Invalid JSON");
    }
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tarun-kb.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePublish = async () => {
    if (!verifiedUser) {
      message.error("Authenticate with your GitHub token first.");
      return;
    }
    setPublishing(true);
    const res = await publishKbToGitHub(token, draft);
    setPublishing(false);
    if (res.ok) {
      onApplyKb(draft);
      message.success("Published KB to GitHub! GitHub Pages will redeploy shortly.");
    } else {
      message.error(res.error ?? "Failed to publish.");
    }
  };

  return (
    <ConfigProvider theme={{ algorithm: darkMode ? antTheme.darkAlgorithm : antTheme.defaultAlgorithm }}>
    <Modal
      open={open}
      onCancel={onClose}
      width={860}
      title={
        <div className="flex items-center gap-2">
          <LockOutlined />
          <span>Owner KB Studio</span>
          <Badge variant="secondary" className="text-[11px] font-normal">
            MahajanTarun Only
          </Badge>
        </div>
      }
      footer={
        verifiedUser ? (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <Space>
              <AntButton icon={<DownloadOutlined />} onClick={handleDownloadJson}>
                Export JSON
              </AntButton>
              <AntButton onClick={handleLogout}>Sign Out</AntButton>
            </Space>
            <Space>
              <AntButton
                onClick={() => {
                  onApplyKb(draft);
                  message.success("Applied to live chat preview (local session).");
                }}
              >
                Preview in Chat
              </AntButton>
              <AntButton
                type="primary"
                icon={<CloudUploadOutlined />}
                loading={publishing}
                onClick={handlePublish}
              >
                Publish to GitHub
              </AntButton>
            </Space>
          </div>
        ) : null
      }
    >
      {!verifiedUser ? (
        <div className="flex flex-col gap-4 py-2">
          <AntAlert
            type="info"
            showIcon
            icon={<SafetyCertificateOutlined />}
            message="Owner-Only Knowledge Base Publishing"
            description={
              <div className="text-xs leading-relaxed">
                This studio commits updates directly to{" "}
                <code>MahajanTarun/mahajantarun.github.io</code> (<code>public/kb/tarun-kb.json</code>).
                Enter a GitHub Fine-Grained Personal Access Token with{" "}
                <strong>Contents: Read &amp; Write</strong> on <code>mahajantarun.github.io</code>.
                Your token stays only in this browser tab&apos;s sessionStorage.
              </div>
            }
          />
          <div className="flex flex-col gap-2">
            <label className="text-xs font-medium">GitHub Personal Access Token</label>
            <Space.Compact className="w-full">
              <AntInput.Password
                prefix={<KeyOutlined />}
                placeholder="github_pat_..."
                value={token}
                onChange={(e) => setToken(e.target.value)}
                onPressEnter={handleVerify}
              />
              <AntButton type="primary" loading={verifying} onClick={handleVerify}>
                Verify Owner
              </AntButton>
            </Space.Compact>
            {authError && <AntAlert type="error" showIcon message={authError} />}
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between rounded-md bg-muted/60 px-3 py-2 text-xs">
            <span className="flex items-center gap-1.5 font-medium text-emerald-600 dark:text-emerald-400">
              <CheckCircleOutlined /> Verified as @{verifiedUser}
            </span>
            <span className="text-muted-foreground">Last KB update: {draft.lastUpdated}</span>
          </div>

          <AntTabs
            defaultActiveKey="profile"
            items={[
              {
                key: "profile",
                label: "Profile & Bio",
                children: (
                  <div className="flex flex-col gap-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-medium block mb-1">Headline</label>
                        <AntInput
                          value={draft.profile.headline}
                          onChange={(e) =>
                            syncDraft({
                              ...draft,
                              profile: { ...draft.profile, headline: e.target.value },
                            })
                          }
                        />
                      </div>
                      <div>
                        <label className="text-xs font-medium block mb-1">Location</label>
                        <AntInput
                          value={draft.profile.location}
                          onChange={(e) =>
                            syncDraft({
                              ...draft,
                              profile: { ...draft.profile, location: e.target.value },
                            })
                          }
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-medium block mb-1">Tagline</label>
                      <AntInput
                        value={draft.profile.tagline}
                        onChange={(e) =>
                          syncDraft({
                            ...draft,
                            profile: { ...draft.profile, tagline: e.target.value },
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium block mb-1">Bio</label>
                      <AntInput.TextArea
                        rows={3}
                        value={draft.profile.bio}
                        onChange={(e) =>
                          syncDraft({
                            ...draft,
                            profile: { ...draft.profile, bio: e.target.value },
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium block mb-1">Availability</label>
                      <AntInput
                        value={draft.profile.availability}
                        onChange={(e) =>
                          syncDraft({
                            ...draft,
                            profile: { ...draft.profile, availability: e.target.value },
                          })
                        }
                      />
                    </div>
                  </div>
                ),
              },
              {
                key: "experience",
                label: `Experience (${draft.experience.length})`,
                children: (
                  <div className="flex flex-col gap-3 max-h-[55vh] overflow-y-auto pr-1">
                    <Card className="shadow-none">
                      <CardHeader className="py-2.5 px-3">
                        <CardTitle className="text-xs">Add Work Experience</CardTitle>
                      </CardHeader>
                      <CardContent className="px-3 pb-3 flex flex-col gap-2">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          <AntInput
                            placeholder="Company"
                            value={newExp.company}
                            onChange={(e) => setNewExp({ ...newExp, company: e.target.value })}
                          />
                          <AntInput
                            placeholder="Role"
                            value={newExp.role}
                            onChange={(e) => setNewExp({ ...newExp, role: e.target.value })}
                          />
                          <AntInput
                            placeholder="Period (e.g. Jan 2023 – Present)"
                            value={newExp.period}
                            onChange={(e) => setNewExp({ ...newExp, period: e.target.value })}
                          />
                          <AntInput
                            placeholder="Location"
                            value={newExp.location}
                            onChange={(e) => setNewExp({ ...newExp, location: e.target.value })}
                          />
                        </div>
                        <AntInput
                          placeholder="One-line summary"
                          value={newExp.summary}
                          onChange={(e) => setNewExp({ ...newExp, summary: e.target.value })}
                        />
                        <AntInput.TextArea
                          rows={2}
                          placeholder="Highlights (one per line)"
                          value={newExp.highlights}
                          onChange={(e) => setNewExp({ ...newExp, highlights: e.target.value })}
                        />
                        <div className="flex gap-2">
                          <AntInput
                            placeholder="Tech stack (comma-separated)"
                            value={newExp.tech}
                            onChange={(e) => setNewExp({ ...newExp, tech: e.target.value })}
                          />
                          <AntButton type="primary" icon={<PlusOutlined />} onClick={handleAddExperience}>
                            Add
                          </AntButton>
                        </div>
                      </CardContent>
                    </Card>
                    <Divider className="my-1" />
                    {draft.experience.map((exp) => (
                      <div
                        key={exp.id}
                        className="flex items-start justify-between rounded-md border p-2.5 text-xs"
                      >
                        <div>
                          <div className="font-semibold">
                            {exp.role} · {exp.company}
                          </div>
                          <div className="text-muted-foreground">
                            {exp.period} · {exp.location}
                          </div>
                        </div>
                        <Popconfirm
                          title="Remove this experience?"
                          onConfirm={() =>
                            syncDraft({
                              ...draft,
                              experience: draft.experience.filter((x) => x.id !== exp.id),
                            })
                          }
                        >
                          <AntButton danger size="small" icon={<DeleteOutlined />} />
                        </Popconfirm>
                      </div>
                    ))}
                  </div>
                ),
              },
              {
                key: "projects",
                label: `Projects (${draft.projects.length})`,
                children: (
                  <div className="flex flex-col gap-3 max-h-[55vh] overflow-y-auto pr-1">
                    <Card className="shadow-none">
                      <CardHeader className="py-2.5 px-3">
                        <CardTitle className="text-xs">Add Project</CardTitle>
                      </CardHeader>
                      <CardContent className="px-3 pb-3 flex flex-col gap-2">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                          <AntInput
                            placeholder="Project Name"
                            value={newProj.name}
                            onChange={(e) => setNewProj({ ...newProj, name: e.target.value })}
                          />
                          <AntInput
                            placeholder="Year (e.g. 2026)"
                            value={newProj.year}
                            onChange={(e) => setNewProj({ ...newProj, year: e.target.value })}
                          />
                          <Select
                            value={newProj.category}
                            onChange={(val) => setNewProj({ ...newProj, category: val })}
                            options={[
                              { value: "AI & Agents", label: "AI & Agents" },
                              { value: "Systems & Tools", label: "Systems & Tools" },
                              { value: "Web & Mobile", label: "Web & Mobile" },
                              { value: "Computer Vision", label: "Computer Vision" },
                              { value: "Hardware & IoT", label: "Hardware & IoT" },
                            ]}
                          />
                        </div>
                        <AntInput.TextArea
                          rows={2}
                          placeholder="Project summary"
                          value={newProj.summary}
                          onChange={(e) => setNewProj({ ...newProj, summary: e.target.value })}
                        />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          <AntInput
                            placeholder="Tech (comma-separated)"
                            value={newProj.tech}
                            onChange={(e) => setNewProj({ ...newProj, tech: e.target.value })}
                          />
                          <AntInput
                            placeholder="GitHub URL (optional)"
                            value={newProj.repoUrl}
                            onChange={(e) => setNewProj({ ...newProj, repoUrl: e.target.value })}
                          />
                        </div>
                        <div className="flex gap-2">
                          <AntInput
                            placeholder="Aliases / keywords (comma-separated)"
                            value={newProj.aliases}
                            onChange={(e) => setNewProj({ ...newProj, aliases: e.target.value })}
                          />
                          <AntButton type="primary" icon={<PlusOutlined />} onClick={handleAddProject}>
                            Add
                          </AntButton>
                        </div>
                      </CardContent>
                    </Card>
                    <Divider className="my-1" />
                    {draft.projects.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-start justify-between rounded-md border p-2.5 text-xs"
                      >
                        <div>
                          <div className="font-semibold flex items-center gap-1.5">
                            {p.name}
                            <Tag className="m-0 text-[10px]">{p.year}</Tag>
                          </div>
                          <div className="text-muted-foreground line-clamp-1">{p.summary}</div>
                        </div>
                        <Popconfirm
                          title="Remove this project?"
                          onConfirm={() =>
                            syncDraft({
                              ...draft,
                              projects: draft.projects.filter((x) => x.id !== p.id),
                            })
                          }
                        >
                          <AntButton danger size="small" icon={<DeleteOutlined />} />
                        </Popconfirm>
                      </div>
                    ))}
                  </div>
                ),
              },
              {
                key: "qa",
                label: `Custom Q&A (${draft.customQA.length})`,
                children: (
                  <div className="flex flex-col gap-3 max-h-[55vh] overflow-y-auto pr-1">
                    <Card className="shadow-none">
                      <CardHeader className="py-2.5 px-3">
                        <CardTitle className="text-xs">Add Custom Q&amp;A Rule</CardTitle>
                      </CardHeader>
                      <CardContent className="px-3 pb-3 flex flex-col gap-2">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          <AntInput
                            placeholder="Topic (e.g. availability, consulting)"
                            value={newQA.topic}
                            onChange={(e) => setNewQA({ ...newQA, topic: e.target.value })}
                          />
                          <AntInput
                            placeholder="Trigger keywords (comma-separated)"
                            value={newQA.keywords}
                            onChange={(e) => setNewQA({ ...newQA, keywords: e.target.value })}
                          />
                        </div>
                        <AntInput.TextArea
                          rows={2}
                          placeholder="Example questions (one per line)"
                          value={newQA.questions}
                          onChange={(e) => setNewQA({ ...newQA, questions: e.target.value })}
                        />
                        <div className="flex gap-2 items-end">
                          <AntInput.TextArea
                            rows={2}
                            placeholder="Bot answer"
                            value={newQA.answer}
                            onChange={(e) => setNewQA({ ...newQA, answer: e.target.value })}
                          />
                          <AntButton type="primary" icon={<PlusOutlined />} onClick={handleAddQA}>
                            Add
                          </AntButton>
                        </div>
                      </CardContent>
                    </Card>
                    <Divider className="my-1" />
                    {draft.customQA.map((q) => (
                      <div
                        key={q.id}
                        className="flex items-start justify-between rounded-md border p-2.5 text-xs"
                      >
                        <div>
                          <div className="font-semibold">{q.questions[0] ?? q.topic}</div>
                          <div className="text-muted-foreground line-clamp-2">{q.answer}</div>
                        </div>
                        <Popconfirm
                          title="Remove this Q&A rule?"
                          onConfirm={() =>
                            syncDraft({
                              ...draft,
                              customQA: draft.customQA.filter((x) => x.id !== q.id),
                            })
                          }
                        >
                          <AntButton danger size="small" icon={<DeleteOutlined />} />
                        </Popconfirm>
                      </div>
                    ))}
                  </div>
                ),
              },
              {
                key: "json",
                label: "Raw JSON",
                children: (
                  <div className="flex flex-col gap-2">
                    {jsonError && <AntAlert type="error" showIcon message={jsonError} />}
                    <AntInput.TextArea
                      rows={14}
                      className="font-mono text-xs"
                      value={rawJson}
                      onChange={(e) => setRawJson(e.target.value)}
                    />
                    <div className="flex justify-end">
                      <AntButton onClick={handleApplyRawJson}>Validate &amp; Apply JSON</AntButton>
                    </div>
                  </div>
                ),
              },
            ]}
          />
        </div>
      )}
    </Modal>
    </ConfigProvider>
  );
}
