import { useEffect, useRef, useState } from "react";
import { translations, type Language, type PlanTranslation } from "../data/translations";
import { deleteLocalVideo, listLocalVideos, saveLocalVideo, type LocalVideo } from "../services/local-videos";

export type Plan = PlanTranslation;

export type Order = {
  id: string;
  name: string;
  phone: string;
  plan: string;
  timestamp: string;
  status: "Нав" | "Иҷро шуд";
};

export type AppItem = {
  id: string;
  name: string;
  platform: "pc" | "android";
  version: string;
  size: string;
  fileType: string;
  downloadUrl: string;
  fileName?: string;
  description: string;
  isActive: boolean;
  updatedAt: string;
};

type VideoItem = LocalVideo & { url: string };

const initialOrders: Order[] = [];

const defaultInitialApps: AppItem[] = [];

function ShieldIcon({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 2.75 20 6v5.7c0 5.1-3.4 8.7-8 9.55-4.6-.85-8-4.45-8-9.55V6l8-3.25Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="m8.7 12.1 2.1 2.1 4.7-5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-4 w-4 shrink-0 text-emerald-500">
      <circle cx="10" cy="10" r="9" fill="currentColor" opacity=".12" />
      <path d="m6 10.2 2.4 2.4L14.2 7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function WindowsIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M0 3.449L9.75 2.1v9.451H0m10.949-9.602L24 0v11.4h-13.051M0 12.6h9.75v9.451L0 20.699M10.949 12.6H24V24l-13.051-1.8" />
    </svg>
  );
}

function AndroidIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.523 15.3414c-.5511 0-.9993-.4486-.9993-.9997s.4482-.9993.9993-.9993c.551 0 .9993.4482.9993.9993.0001.5511-.4482.9997-.9993.9997m-11.046 0c-.5511 0-.9993-.4486-.9993-.9997s.4482-.9993.9993-.9993c.5511 0 .9993.4482.9993.9993 0 .5511-.4482.9997-.9993.9997m11.4045-6.02l1.9973-3.4592a.416.416 0 00-.1521-.5676.416.416 0 00-.5676.1521l-2.0223 3.503C15.5902 8.4114 13.8533 8.0805 12 8.0805c-1.8534 0-3.5903.3309-5.1368.8692L4.8409 5.4467a.4161.4161 0 00-.5677-.1521.4157.4157 0 00-.1521.5676l1.9973 3.4592C2.6889 11.1867.3432 14.6589 0 18.761h24c-.3432-4.1021-2.6889-7.5743-6.1185-9.4396" />
    </svg>
  );
}

function DownloadIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
    </svg>
  );
}

function FolderIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
    </svg>
  );
}

function GlobeIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
    </svg>
  );
}

export function AntivirusLanding() {
  const [lang, setLang] = useState<Language>("tg");
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [apps, setApps] = useState<AppItem[]>(defaultInitialApps);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [adminTab, setAdminTab] = useState<"orders" | "apps" | "videos">("apps");
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const videoUrls = useRef(new Set<string>());
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videosLoading, setVideosLoading] = useState(true);
  const [videosUnavailable, setVideosUnavailable] = useState(false);
  const [videoBusy, setVideoBusy] = useState(false);
  const [videoMessage, setVideoMessage] = useState("");
  const [appFilter, setAppFilter] = useState<"all" | "pc" | "android">("all");
  const [siteAppFilter, setSiteAppFilter] = useState<"all" | "pc" | "android">("all");
  const [secretClickCount, setSecretClickCount] = useState(0);

  // App Add/Edit Modal state
  const [isAppModalOpen, setIsAppModalOpen] = useState(false);
  const [editingAppId, setEditingAppId] = useState<string | null>(null);
  const [formPlatform, setFormPlatform] = useState<"pc" | "android">("pc");
  const [formName, setFormName] = useState("");
  const [formVersion, setFormVersion] = useState("v1.0.0");
  const [formSize, setFormSize] = useState("45 MB");
  const [formFileType, setFormFileType] = useState(".exe");
  const [formDownloadUrl, setFormDownloadUrl] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formIsActive, setFormIsActive] = useState(true);

  // File Picker & Folder Selection state
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFileName, setSelectedFileName] = useState("");
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [uploadMode, setUploadMode] = useState<"file" | "url">("file");

  // Download notification toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const t = translations[lang];
  const plans = t.plansList;

  useEffect(() => {
    let active = true;

    // First try fetching videos from Server API
    fetch("/api/videos")
      .then((res) => (res.ok ? res.json() : []))
      .then((serverVideos) => {
        if (!active) return;
        if (Array.isArray(serverVideos) && serverVideos.length > 0) {
          setVideos(serverVideos);
          setVideosLoading(false);
          return;
        }
        // Fallback to indexedDB if server is empty
        listLocalVideos().then((items) => {
          if (!active) return;
          const loaded = items.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((item) => {
            const url = URL.createObjectURL(item.file);
            videoUrls.current.add(url);
            return { ...item, url };
          });
          setVideos(loaded);
        }).catch(() => { if (active) setVideosUnavailable(true); })
          .finally(() => { if (active) setVideosLoading(false); });
      })
      .catch(() => {
        if (!active) return;
        listLocalVideos().then((items) => {
          if (!active) return;
          const loaded = items.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((item) => {
            const url = URL.createObjectURL(item.file);
            videoUrls.current.add(url);
            return { ...item, url };
          });
          setVideos(loaded);
        }).catch(() => { if (active) setVideosUnavailable(true); })
          .finally(() => { if (active) setVideosLoading(false); });
      });

    return () => { active = false; videoUrls.current.forEach((url) => URL.revokeObjectURL(url)); videoUrls.current.clear(); };
  }, []);

  const uploadVideo = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!videoFile) return;
    const form = e.currentTarget;
    setVideoBusy(true);
    setVideoMessage("");
    try {
      if (!["video/mp4", "video/webm"].includes(videoFile.type) || videoFile.size === 0 || videoFile.size > 50 * 1024 * 1024) throw new Error("MP4 ё WebM то 50 MB интихоб кунед / Choose MP4 or WebM up to 50 MB");
      const video: LocalVideo = { id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, file: videoFile, createdAt: new Date().toISOString() };
      await saveLocalVideo(video);
      const url = URL.createObjectURL(video.file);
      videoUrls.current.add(url);
      setVideos((current) => [{ ...video, url }, ...current]);
      setVideoFile(null);
      form.reset();
      setVideoMessage("Видео илова шуд / Video uploaded");
    } catch (error) {
      setVideoMessage(error instanceof Error ? error.message : "Хатогӣ / Error");
    } finally {
      setVideoBusy(false);
    }
  };

  const deleteVideo = async (id: string) => {
    if (!window.confirm(lang === "en" ? "Delete this video?" : lang === "ru" ? "Удалить видео?" : "Видеоро нест мекунед?")) return;
    setVideoBusy(true);
    try {
      await deleteLocalVideo(id);
      const removed = videos.find((video) => video.id === id);
      if (removed) { URL.revokeObjectURL(removed.url); videoUrls.current.delete(removed.url); }
      setVideos((current) => current.filter((video) => video.id !== id));
      setVideoMessage("Видео нест шуд / Video deleted");
    } catch (error) {
      setVideoMessage(error instanceof Error ? error.message : "Хатогӣ / Error");
    } finally {
      setVideoBusy(false);
    }
  };

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem("antivirus_lang") as Language | null;
      if (savedLang && (savedLang === "tg" || savedLang === "ru" || savedLang === "en")) {
        setLang(savedLang);
        document.documentElement.lang = savedLang;
      }
      const savedOrders = localStorage.getItem("antivirus_orders");
      if (savedOrders) {
        const parsedOrders = JSON.parse(savedOrders) as Order[];
        setOrders(parsedOrders.filter((order) => order.id !== "1" && order.id !== "2"));
      }
      const savedApps = localStorage.getItem("antivirus_apps");
      if (savedApps) {
        const parsedApps = JSON.parse(savedApps) as AppItem[];
        setApps(parsedApps.filter((app) => app.id !== "app-pc-1" && app.id !== "app-android-1"));
      }
      const savedAdmin = localStorage.getItem("antivirus_is_admin");
      if (savedAdmin === "true") {
        setIsAdmin(true);
      }
    } catch {
      // ignore
    }

    // Load data from Server so all devices (phone, PC, etc.) see the exact same posts/apps/orders
    fetch("/api/apps")
      .then((res) => (res.ok ? res.json() : []))
      .then((serverApps) => {
        if (Array.isArray(serverApps) && serverApps.length > 0) {
          setApps(serverApps);
          try {
            localStorage.setItem("antivirus_apps", JSON.stringify(serverApps));
          } catch {}
        }
      })
      .catch(() => {});

    fetch("/api/orders")
      .then((res) => (res.ok ? res.json() : []))
      .then((serverOrders) => {
        if (Array.isArray(serverOrders) && serverOrders.length > 0) {
          setOrders(serverOrders);
          try {
            localStorage.setItem("antivirus_orders", JSON.stringify(serverOrders));
          } catch {}
        }
      })
      .catch(() => {});

    // Secret entry 1: URL parameter (?admin, ?login, #admin, #login)
    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      if (
        urlParams.has("admin") ||
        urlParams.has("login") ||
        window.location.hash === "#admin" ||
        window.location.hash === "#login"
      ) {
        setIsLoginModalOpen(true);
      }

      // Secret entry 2: Keyboard shortcut (Alt + A or Ctrl + Shift + A)
      const handleKeyDown = (e: KeyboardEvent) => {
        if (
          (e.altKey && (e.key === "A" || e.key === "a" || e.key === "ф" || e.key === "Ф")) ||
          (e.ctrlKey && e.shiftKey && (e.key === "A" || e.key === "a" || e.key === "ф" || e.key === "Ф"))
        ) {
          e.preventDefault();
          const currentAdmin = localStorage.getItem("antivirus_is_admin") === "true";
          if (currentAdmin) {
            setIsAdminModalOpen((prev) => !prev);
          } else {
            setIsLoginModalOpen((prev) => !prev);
          }
        }
      };

      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }
  }, []);

  const handleSecretTrigger = () => {
    setSecretClickCount((prev) => {
      const next = prev + 1;
      if (next >= 3) {
        if (isAdmin) {
          setIsAdminModalOpen(true);
        } else {
          setIsLoginModalOpen(true);
        }
        return 0;
      }
      return next;
    });
  };

  const changeLanguage = (newLang: Language) => {
    setLang(newLang);
    try {
      localStorage.setItem("antivirus_lang", newLang);
      document.documentElement.lang = newLang;
    } catch {
      // ignore
    }
  };

  const saveOrders = (newOrders: Order[]) => {
    setOrders(newOrders);
    try {
      localStorage.setItem("antivirus_orders", JSON.stringify(newOrders));
    } catch {
      // ignore
    }
    // Sync with Server API
    fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orders: newOrders }),
    }).catch(() => {});
  };

  const saveApps = (newApps: AppItem[]) => {
    setApps(newApps);
    try {
      localStorage.setItem("antivirus_apps", JSON.stringify(newApps));
    } catch {
      // ignore
    }
    // Sync with Server API
    fetch("/api/apps", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ apps: newApps }),
    }).catch(() => {});
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPass = loginPassword.trim();
    const validPasswords = [
      "TJ#Admin@2026!SecureKey",
      "admin2026",
      "admin",
      "antivirus2026",
      "tjadmin2026",
    ];
    if (validPasswords.includes(cleanPass)) {
      setIsAdmin(true);
      setIsAdminModalOpen(true);
      setIsLoginModalOpen(false);
      setLoginPassword("");
      setLoginError("");
      try {
        localStorage.setItem("antivirus_is_admin", "true");
      } catch {
        // ignore
      }
    } else {
      setLoginError(t.loginPassError);
    }
  };

  const handleLogout = () => {
    setIsAdmin(false);
    setIsAdminModalOpen(false);
    try {
      localStorage.removeItem("antivirus_is_admin");
    } catch {
      // ignore
    }
  };

  const openCheckout = (plan: Plan) => {
    setSelectedPlan(plan);
    setSubmitted(false);
  };

  const toggleOrderStatus = (orderId: string) => {
    const updated = orders.map((o) =>
      o.id === orderId ? { ...o, status: (o.status === "Нав" ? "Иҷро шуд" : "Нав") as Order["status"] } : o
    );
    saveOrders(updated);
  };

  const deleteOrder = (orderId: string) => {
    if (window.confirm(t.adminConfirmDeleteOrder)) {
      const updated = orders.filter((o) => o.id !== orderId);
      saveOrders(updated);
    }
  };

  // Process selected file from folder / computer
  const processSelectedFile = (file: File) => {
    setSelectedFileName(file.name);

    // 1. Extension
    const ext = file.name.includes(".") ? `.${file.name.split(".").pop()?.toLowerCase()}` : "";
    if (ext) {
      setFormFileType(ext);
    }

    // 2. Platform detection
    if (ext === ".apk") {
      setFormPlatform("android");
    } else if (ext === ".exe" || ext === ".msi") {
      setFormPlatform("pc");
    }

    // 3. File size calculation
    const sizeInMb = file.size / (1024 * 1024);
    if (sizeInMb >= 1) {
      setFormSize(`${sizeInMb.toFixed(sizeInMb >= 10 ? 0 : 1)} MB`);
    } else {
      const sizeInKb = file.size / 1024;
      setFormSize(`${Math.max(1, Math.round(sizeInKb))} KB`);
    }

    // 4. Version auto-detection if filename contains version
    const verMatch = file.name.match(/v?(\d+\.\d+(?:\.\d+)?)/i);
    if (verMatch && verMatch[1]) {
      setFormVersion(verMatch[0].startsWith("v") || verMatch[0].startsWith("V") ? verMatch[0] : `v${verMatch[1]}`);
    }

    // 5. Name suggestion
    if (!formName || formName.includes("Antivirus.tj") || formName.includes("Барнома")) {
      if (ext === ".apk") {
        setFormName(
          lang === "tg"
            ? "Antivirus.tj Mobile барои Android"
            : lang === "ru"
            ? "Antivirus.tj Mobile для Android"
            : "Antivirus.tj Mobile for Android"
        );
      } else if (ext === ".exe" || ext === ".msi") {
        setFormName(
          lang === "tg"
            ? "Antivirus.tj Security барои Компютер"
            : lang === "ru"
            ? "Antivirus.tj Security для Компьютера"
            : "Antivirus.tj Security for PC"
        );
      } else {
        const cleanName = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ");
        setFormName(cleanName);
      }
    }

    // 6. Download URL
    try {
      const objectUrl = URL.createObjectURL(file);
      setFormDownloadUrl(objectUrl);
    } catch {
      setFormDownloadUrl(`/downloads/${file.name}`);
    }

    showToast(`${t.toastFileChosen} (${file.name})`);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processSelectedFile(file);
    }
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingFile(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processSelectedFile(file);
    }
  };

  const removeSelectedFile = () => {
    setSelectedFileName("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    if (formPlatform === "pc") {
      setFormDownloadUrl("https://antivirus.tj/downloads/antivirus-pc-setup.exe");
    } else {
      setFormDownloadUrl("https://antivirus.tj/downloads/antivirus-mobile.apk");
    }
  };

  const openAddAppModal = (platform: "pc" | "android" = "pc") => {
    setEditingAppId(null);
    setFormPlatform(platform);
    setSelectedFileName("");
    setUploadMode("file");
    setFormName("");
    setFormVersion("v1.0.0");
    setFormSize(platform === "pc" ? "30 MB" : "24 MB");
    setFormFileType(platform === "pc" ? ".exe" : ".apk");
    setFormDownloadUrl("");
    setFormDescription("");
    setFormIsActive(true);
    setIsAppModalOpen(true);
  };

  const openEditAppModal = (app: AppItem) => {
    setEditingAppId(app.id);
    setFormPlatform(app.platform);
    setFormName(app.name);
    setFormVersion(app.version);
    setFormSize(app.size);
    setFormFileType(app.fileType);
    setFormDownloadUrl(app.downloadUrl);
    setFormDescription(app.description);
    setFormIsActive(app.isActive);
    setSelectedFileName(app.fileName || "");
    setUploadMode(app.fileName ? "file" : "url");
    setIsAppModalOpen(true);
  };

  const handleSaveAppSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formDownloadUrl.trim()) return;

    if (editingAppId) {
      const updated = apps.map((a) =>
        a.id === editingAppId
          ? {
              ...a,
              platform: formPlatform,
              name: formName.trim(),
              version: formVersion.trim() || "v1.0.0",
              size: formSize.trim() || "30 MB",
              fileType: formFileType.trim() || (formPlatform === "pc" ? ".exe" : ".apk"),
              downloadUrl: formDownloadUrl.trim(),
              fileName: selectedFileName || a.fileName,
              description: formDescription.trim(),
              isActive: formIsActive,
              updatedAt: new Date().toLocaleDateString("ru-RU"),
            }
          : a
      );
      saveApps(updated);
      showToast(lang === "tg" ? "Барнома бомуваффақият нав карда шуд!" : lang === "ru" ? "Программа успешно обновлена!" : "Application updated successfully!");
    } else {
      const newApp: AppItem = {
        id: `app-${Date.now()}`,
        platform: formPlatform,
        name: formName.trim(),
        version: formVersion.trim() || "v1.0.0",
        size: formSize.trim() || "30 MB",
        fileType: formFileType.trim() || (formPlatform === "pc" ? ".exe" : ".apk"),
        downloadUrl: formDownloadUrl.trim(),
        fileName: selectedFileName || undefined,
        description: formDescription.trim(),
        isActive: formIsActive,
        updatedAt: new Date().toLocaleDateString("ru-RU"),
      };
      saveApps([newApp, ...apps]);
      showToast(lang === "tg" ? "Барномаи нав илова шуд!" : lang === "ru" ? "Новая программа добавлена!" : "New application added successfully!");
    }
    setIsAppModalOpen(false);
  };

  const deleteApp = (appId: string) => {
    if (window.confirm(t.adminConfirmDeleteApp)) {
      const updated = apps.filter((a) => a.id !== appId);
      saveApps(updated);
    }
  };

  const toggleAppActive = (appId: string) => {
    const updated = apps.map((a) => (a.id === appId ? { ...a, isActive: !a.isActive } : a));
    saveApps(updated);
  };

  const restoreDefaultApps = () => {
    if (window.confirm(t.adminResetConfirm)) {
      saveApps(defaultInitialApps);
      showToast(lang === "tg" ? "Барномаҳо барқарор шуданд!" : lang === "ru" ? "Программы сброшены к стандартным!" : "Default applications restored!");
    }
  };

  const handleDownloadClick = (app: AppItem) => {
    showToast(`${t.toastDownloadStarted} (${app.name})`);

    // Initiate file download
    const link = document.createElement("a");
    link.href = app.downloadUrl;
    link.download = app.fileName || `${app.platform === "pc" ? "antivirus-pc-setup" : "antivirus-mobile"}${app.fileType}`;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleOrderSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get("name") as string;
    const phone = formData.get("phone") as string;

    const newOrder: Order = {
      id: Date.now().toString(),
      name: name.trim(),
      phone: phone.trim(),
      plan: selectedPlan?.name || "Total",
      timestamp: new Date().toLocaleString(lang === "en" ? "en-US" : "ru-RU"),
      status: "Нав",
    };

    saveOrders([newOrder, ...orders]);
    setSubmitted(true);
    showToast(t.toastOrderPlaced);
  };

  const filteredApps = apps.filter((app) => {
    if (appFilter === "all") return true;
    return app.platform === appFilter;
  });

  const activeSiteApps = apps
    .filter((a) => a.isActive)
    .filter((a) => {
      if (siteAppFilter === "all") return true;
      return a.platform === siteAppFilter;
    });

  return (
    <div className="min-h-screen bg-[#f7fbf9] text-slate-800 antialiased selection:bg-[#daf5e9] selection:text-[#168f63]">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-2xl bg-slate-900 px-5 py-4 text-white shadow-2xl border border-slate-700 animate-bounce">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-emerald-500 text-white font-bold text-sm">
            ✓
          </span>
          <p className="text-sm font-bold">{toastMessage}</p>
        </div>
      )}

      {/* Hidden File Input for Folder Selection */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".exe,.msi,.apk,.zip,.rar,.dmg"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-emerald-950/5 bg-white/80 shadow-[0_8px_30px_rgba(15,50,35,.04)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3.5 lg:px-8">
          <div
            onClick={handleSecretTrigger}
            className="flex items-center gap-2.5 font-black text-xl tracking-tight text-slate-950 cursor-pointer select-none"
            title="Antivirus.tj"
          >
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#168f63] text-white shadow-md shadow-emerald-700/20">
              <ShieldIcon className="h-6 w-6" />
            </span>
            <span>
              Antivirus<span className="text-[#168f63]">.tj</span>
            </span>
            <span className="rounded-full bg-[#eaf8f2] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-[#168f63]">
              {t.logoSubtitle}
            </span>
          </div>

          <nav className="hidden items-center gap-7 text-sm font-semibold text-slate-600 md:flex">
            <a href="#downloads" className="hover:text-slate-950 transition flex items-center gap-1.5">
              <span>📥</span> {t.navDownloads}
            </a>
            <a href="#videos" className="hover:text-slate-950 transition">
              {lang === "en" ? "Videos" : "Видео"}
            </a>
            <a href="#features" className="hover:text-slate-950 transition">
              {t.navFeatures}
            </a>
            <a href="#products" className="hover:text-slate-950 transition">
              {t.navPlans}
            </a>
            <a href="#support" className="hover:text-slate-950 transition">
              {t.navSupport}
            </a>

            {/* Language Switcher */}
            <div className="flex items-center rounded-xl bg-slate-100 p-1 border border-slate-200">
              <button
                onClick={() => changeLanguage("tg")}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition flex items-center gap-1 cursor-pointer ${
                  lang === "tg" ? "bg-white text-[#168f63] shadow-sm" : "text-slate-600 hover:text-slate-950"
                }`}
                title="Тоҷикӣ"
              >
                <span>🇹🇯</span>
                <span>TJ</span>
              </button>
              <button
                onClick={() => changeLanguage("ru")}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition flex items-center gap-1 cursor-pointer ${
                  lang === "ru" ? "bg-white text-[#168f63] shadow-sm" : "text-slate-600 hover:text-slate-950"
                }`}
                title="Русский"
              >
                <span>🇷🇺</span>
                <span>RU</span>
              </button>
              <button
                onClick={() => changeLanguage("en")}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition flex items-center gap-1 cursor-pointer ${
                  lang === "en" ? "bg-white text-[#168f63] shadow-sm" : "text-slate-600 hover:text-slate-950"
                }`}
                title="English"
              >
                <span>🇬🇧</span>
                <span>EN</span>
              </button>
            </div>

            {/* Admin button - only visible when logged in as Admin */}
            {isAdmin && (
              <button
                onClick={() => {
                  setIsAdminModalOpen(true);
                  setAdminTab("apps");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="text-xs font-bold px-3 py-1.5 rounded-lg border transition cursor-pointer flex items-center gap-1 bg-emerald-100 text-emerald-900 border-emerald-300 hover:bg-emerald-200 shadow-xs"
              >
                <span>⚙️</span> {t.adminActive}
              </button>
            )}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <a
              href="#downloads"
              className="rounded-xl bg-[#168f63] px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-emerald-700/20 transition hover:bg-[#117b54] cursor-pointer flex items-center gap-1.5"
            >
              <DownloadIcon className="h-4 w-4" />
              {t.btnDownloadApp}
            </a>
          </div>

          <div className="flex items-center gap-2 md:hidden">
            {/* Mobile language switch */}
            <div className="flex items-center rounded-lg bg-slate-100 p-0.5 border border-slate-200">
              <button
                onClick={() => changeLanguage("tg")}
                className={`px-1.5 py-0.5 text-[11px] font-bold rounded ${
                  lang === "tg" ? "bg-white text-[#168f63] shadow-xs" : "text-slate-600"
                }`}
              >
                TJ
              </button>
              <button
                onClick={() => changeLanguage("ru")}
                className={`px-1.5 py-0.5 text-[11px] font-bold rounded ${
                  lang === "ru" ? "bg-white text-[#168f63] shadow-xs" : "text-slate-600"
                }`}
              >
                RU
              </button>
              <button
                onClick={() => changeLanguage("en")}
                className={`px-1.5 py-0.5 text-[11px] font-bold rounded ${
                  lang === "en" ? "bg-white text-[#168f63] shadow-xs" : "text-slate-600"
                }`}
              >
                EN
              </button>
            </div>

            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="rounded-xl border border-slate-200 p-2 text-slate-700 cursor-pointer"
              aria-label="Интихоби меню"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={menuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <nav className="border-b border-slate-200 bg-white px-5 py-4 md:hidden">
            <div className="flex flex-col gap-3 font-semibold text-slate-700">
              <a href="#downloads" onClick={() => setMenuOpen(false)} className="py-1">
                📥 {t.navDownloads}
              </a>
              <a href="#videos" onClick={() => setMenuOpen(false)} className="py-1">
                {lang === "en" ? "Videos" : "Видео"}
              </a>
              <a href="#features" onClick={() => setMenuOpen(false)} className="py-1">
                {t.navFeatures}
              </a>
              <a href="#products" onClick={() => setMenuOpen(false)} className="py-1">
                {t.navPlans}
              </a>
              <a href="#support" onClick={() => setMenuOpen(false)} className="py-1">
                {t.navSupport}
              </a>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500">{t.langTitle}:</span>
                <div className="flex gap-1">
                  <button
                    onClick={() => changeLanguage("tg")}
                    className={`px-2.5 py-1 text-xs font-bold rounded-lg border ${
                      lang === "tg" ? "bg-emerald-50 text-[#168f63] border-[#168f63]" : "bg-white border-slate-200"
                    }`}
                  >
                    🇹🇯 Тоҷикӣ
                  </button>
                  <button
                    onClick={() => changeLanguage("ru")}
                    className={`px-2.5 py-1 text-xs font-bold rounded-lg border ${
                      lang === "ru" ? "bg-emerald-50 text-[#168f63] border-[#168f63]" : "bg-white border-slate-200"
                    }`}
                  >
                    🇷🇺 Русский
                  </button>
                  <button
                    onClick={() => changeLanguage("en")}
                    className={`px-2.5 py-1 text-xs font-bold rounded-lg border ${
                      lang === "en" ? "bg-emerald-50 text-[#168f63] border-[#168f63]" : "bg-white border-slate-200"
                    }`}
                  >
                    🇬🇧 English
                  </button>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
                {isAdmin && (
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      setIsAdminModalOpen(true);
                      setAdminTab("apps");
                    }}
                    className="rounded-xl border border-emerald-300 bg-emerald-50 py-2.5 text-center text-sm font-bold text-emerald-900 shadow-xs"
                  >
                    ⚙️ {t.adminActive}
                  </button>
                )}
                <a
                  href="#downloads"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl bg-[#168f63] py-2.5 text-center text-sm font-bold text-white flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <DownloadIcon className="h-4 w-4" />
                  {t.btnDownloadApp}
                </a>
              </div>
            </div>
          </nav>
        )}
      </header>

      <main>
        {/* Hero Section */}
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -right-32 -top-44 h-[560px] w-[560px] rounded-full bg-[#bdeed8]/70 blur-3xl" />
            <div className="absolute -left-44 top-40 h-72 w-72 rounded-full bg-blue-100/60 blur-3xl" />
          </div>
          <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 lg:grid-cols-[1.05fr_.95fr] lg:px-8 lg:py-24">
            <div>
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-200/80 bg-white/80 px-4 py-2 text-xs font-bold text-emerald-700 shadow-sm backdrop-blur">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                {t.heroBadge}
              </div>
              <h1 className="max-w-2xl text-4xl font-black leading-[1.08] tracking-tight text-slate-950 sm:text-6xl lg:text-[64px]">
                {t.heroTitle1} <span className="text-[#168f63]">{t.heroTitleHighlight}</span> {t.heroTitle2}
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
                {t.heroSubtitle}
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a
                  href="#downloads"
                  className="rounded-xl bg-[#168f63] px-6 py-3.5 text-center text-sm font-bold text-white shadow-[0_14px_30px_rgba(22,143,99,.24)] transition hover:-translate-y-0.5 hover:bg-[#117b54] cursor-pointer flex items-center justify-center gap-2"
                >
                  <DownloadIcon className="h-4 w-4" />
                  {t.heroBtnDownload}
                </a>
                <a
                  href="#products"
                  className="rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-center text-sm font-bold text-slate-800 transition hover:border-slate-400"
                >
                  {t.heroBtnPlans}
                </a>
              </div>
              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-slate-600">
                <span className="flex items-center gap-2"><CheckIcon /> {t.heroCheck1}</span>
                <span className="flex items-center gap-2"><CheckIcon /> {t.heroCheck2}</span>
                <span className="flex items-center gap-2"><CheckIcon /> {t.heroCheck3}</span>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[540px]">
              <div className="absolute -bottom-7 -left-5 z-10 hidden rounded-2xl border border-slate-100 bg-white p-4 shadow-[0_18px_50px_rgba(15,23,42,.12)] sm:block">
                <p className="text-xs font-bold uppercase tracking-widest text-slate-400">{t.systemStatus}</p>
                <div className="mt-2 flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-emerald-50 text-[#168f63]"><ShieldIcon className="h-6 w-6" /></span>
                  <div><p className="text-sm font-bold">{t.systemStatusSafe}</p><p className="text-xs text-slate-500">{t.systemStatusDesc}</p></div>
                </div>
              </div>
              <div className="relative aspect-[4/3] rounded-[32px] border border-white/80 bg-gradient-to-br from-[#e7fff3] via-[#d1f4e3] to-[#a5ddc8] p-3 shadow-[0_30px_80px_rgba(41,83,68,.18)] sm:p-5">
                <div className="absolute right-8 top-8 h-16 w-16 rounded-full border-[12px] border-white/40" />
                <div className="absolute bottom-9 right-16 h-10 w-10 rounded-xl bg-white/50 rotate-12" />
                <div className="relative h-full overflow-hidden rounded-[24px] border border-white/20 bg-gradient-to-br from-[#102b24] via-slate-950 to-[#071b18] p-4 text-white shadow-2xl sm:p-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm font-bold"><ShieldIcon className="h-5 w-5 text-emerald-400" />Antivirus.tj</div>
                    <span className="rounded-full bg-emerald-400/10 px-2.5 py-1 text-[10px] font-bold text-emerald-300">{t.protectionActive}</span>
                  </div>
                  <div className="mt-7 grid h-[calc(100%-50px)] place-items-center rounded-2xl border border-white/5 bg-white/[.03]">
                    <div className="text-center">
                      <div className="relative mx-auto grid h-24 w-24 place-items-center rounded-full border-[8px] border-emerald-400/15 shadow-[0_0_60px_rgba(52,211,153,.18)] sm:h-28 sm:w-28">
                        <div className="absolute inset-[-8px] rounded-full border-[8px] border-emerald-400 border-l-transparent -rotate-45" />
                        <ShieldIcon className="h-12 w-12 text-emerald-400" />
                      </div>
                      <p className="mt-4 text-lg font-bold">{t.pcPhoneProtection}</p>
                      <div className="mt-2 flex items-center justify-center gap-3 text-xs text-emerald-300 font-semibold">
                        <span className="flex items-center gap-1"><WindowsIcon className="h-3.5 w-3.5" /> Windows</span>
                        <span>•</span>
                        <span className="flex items-center gap-1"><AndroidIcon className="h-3.5 w-3.5" /> Android</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section id="features" className="border-y border-emerald-950/5 bg-white/80">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-5 py-8 sm:gap-5 lg:grid-cols-4 lg:px-8">
            {[
              [t.stat1Value, t.stat1Label],
              [t.stat2Value, t.stat2Label],
              [t.stat3Value, t.stat3Label],
              [t.stat4Value, t.stat4Label],
            ].map(([value, label]) => (
              <div key={label} className="rounded-2xl border border-emerald-100/70 bg-[#f7fcf9] px-3 py-5 text-center">
                <p className="text-2xl font-black text-emerald-800">{value}</p>
                <p className="mt-1 text-xs font-semibold text-slate-500 sm:text-sm">{label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Dedicated DOWNLOADS Section for PC & Android */}
        <section id="downloads" className="relative mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-24">
          <div className="mx-auto max-w-2xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3.5 py-1 text-xs font-black uppercase tracking-wider text-[#168f63] border border-emerald-200">
              <span>💻 📱</span> {t.downloadsBadge}
            </div>
            <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl text-slate-900">
              {t.downloadsTitle}
            </h2>
            <p className="mt-3 text-slate-600">
              {t.downloadsSubtitle}
            </p>

            {/* Filter buttons */}
            <div className="mt-7 inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200">
              <button
                onClick={() => setSiteAppFilter("all")}
                className={`rounded-lg px-4 py-2 text-xs font-bold transition cursor-pointer ${
                  siteAppFilter === "all" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {t.filterAll}
              </button>
              <button
                onClick={() => setSiteAppFilter("pc")}
                className={`rounded-lg px-4 py-2 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  siteAppFilter === "pc" ? "bg-white text-blue-700 shadow-sm" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <WindowsIcon className="h-3.5 w-3.5" />
                {t.filterPc}
              </button>
              <button
                onClick={() => setSiteAppFilter("android")}
                className={`rounded-lg px-4 py-2 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  siteAppFilter === "android" ? "bg-white text-emerald-700 shadow-sm" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <AndroidIcon className="h-3.5 w-3.5" />
                {t.filterAndroid}
              </button>
            </div>
          </div>

          {/* Apps Cards Grid */}
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:gap-8">
            {activeSiteApps.map((app) => (
              <div
                key={app.id}
                className="relative rounded-3xl border border-slate-200 bg-white p-7 shadow-[0_20px_50px_rgba(15,23,42,.06)] transition hover:-translate-y-1 hover:border-emerald-300 hover:shadow-xl flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <div
                        className={`grid h-14 w-14 place-items-center rounded-2xl text-2xl font-bold shadow-sm ${
                          app.platform === "pc"
                            ? "bg-blue-50 text-blue-600 border border-blue-100"
                            : "bg-emerald-50 text-[#168f63] border border-emerald-100"
                        }`}
                      >
                        {app.platform === "pc" ? <WindowsIcon className="h-7 w-7" /> : <AndroidIcon className="h-7 w-7" />}
                      </div>
                      <div>
                        <span
                          className={`inline-block text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                            app.platform === "pc"
                              ? "bg-blue-100 text-blue-800"
                              : "bg-emerald-100 text-emerald-800"
                          }`}
                        >
                          {app.platform === "pc" ? t.labelPc : t.labelAndroid}
                        </span>
                        <h3 className="text-xl font-black text-slate-900 mt-1">{app.name}</h3>
                      </div>
                    </div>
                  </div>

                  <p className="mt-4 text-sm text-slate-600 leading-relaxed">{app.description}</p>

                  <div className="mt-5 grid grid-cols-3 gap-2 rounded-2xl bg-slate-50 p-3 text-center border border-slate-100">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{t.versionLabel}</p>
                      <p className="mt-0.5 text-xs font-bold text-slate-800">{app.version}</p>
                    </div>
                    <div className="border-x border-slate-200">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{t.sizeLabel}</p>
                      <p className="mt-0.5 text-xs font-bold text-slate-800">{app.size}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{t.formatLabel}</p>
                      <p className="mt-0.5 text-xs font-mono font-bold text-slate-800">{app.fileType}</p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2 text-xs text-slate-500 font-semibold">
                    <CheckIcon />
                    <span>
                      {app.platform === "pc" ? t.sysReqPc : t.sysReqAndroid}
                    </span>
                  </div>
                </div>

                <div className="mt-7 pt-4 border-t border-slate-100">
                  <button
                    onClick={() => handleDownloadClick(app)}
                    className={`w-full rounded-2xl py-3.5 px-5 text-sm font-bold text-white shadow-lg transition flex items-center justify-center gap-2 cursor-pointer ${
                      app.platform === "pc"
                        ? "bg-slate-950 hover:bg-[#168f63] shadow-slate-950/10"
                        : "bg-[#168f63] hover:bg-[#117b54] shadow-emerald-700/20"
                    }`}
                  >
                    <DownloadIcon className="h-4 w-4" />
                    {t.btnDownload} ({app.fileType})
                  </button>
                  <p className="mt-2 text-center text-[11px] text-slate-400 font-medium">
                    {t.safeGuarantee}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {activeSiteApps.length === 0 && (
            <div className="text-center py-12 bg-white rounded-3xl border border-slate-200 p-8">
              <p className="text-3xl mb-2">📦</p>
              <p className="font-bold text-slate-800">{t.noAppsTitle}</p>
              <p className="text-xs text-slate-500 mt-1">{t.noAppsDesc}</p>
            </div>
          )}
        </section>

        <section id="videos" className="scroll-mt-24 mx-auto max-w-7xl px-5 py-20 text-center lg:px-8">
          <div className="rounded-[32px] border border-emerald-100 bg-white px-5 py-12 shadow-[0_20px_70px_rgba(15,80,50,.06)] sm:px-10">
            <span aria-hidden="true" className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-emerald-50 text-xl">▶</span>
            <h2 className="text-3xl font-black tracking-tight text-slate-950">{lang === "en" ? "Videos" : "Видео"}</h2>
            {videosLoading ? (
              <p className="mt-4 text-slate-600" role="status">{lang === "tg" ? "Видеоҳо бор мешаванд..." : lang === "ru" ? "Загрузка видео..." : "Loading videos..."}</p>
            ) : videosUnavailable ? (
              <p className="mt-4 text-slate-600" role="status">{lang === "tg" ? "Видеоҳо дар ин браузер дастрас нестанд." : lang === "ru" ? "Видео недоступны в этом браузере." : "Videos are unavailable in this browser."}</p>
            ) : videos.length === 0 ? (
              <p className="mt-4 text-slate-600">{lang === "tg" ? "Ҳоло видеоҳо мавҷуд нестанд." : lang === "ru" ? "Пока видео нет." : "There are no videos yet."}</p>
            ) : (
              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {videos.map((video) => <video key={video.id} controls preload="metadata" src={video.url} className="aspect-video w-full rounded-2xl bg-slate-900 shadow-lg shadow-emerald-950/10" />)}
              </div>
            )}
          </div>
        </section>

        {/* Pricing Plans */}
        <section id="products" className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-24 bg-slate-50/50">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-black uppercase tracking-[.22em] text-[#168f63]">{t.plansBadge}</p>
            <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">{t.plansTitle}</h2>
            <p className="mt-4 text-slate-600">{t.plansSubtitle}</p>
          </div>

          <div className="mt-12 grid gap-5 lg:grid-cols-3">
            {plans.map((plan) => (
              <article key={plan.name} className={`relative rounded-2xl border bg-white p-6 shadow-[0_16px_50px_rgba(15,23,42,.06)] transition hover:-translate-y-1 ${plan.popular ? "border-[#168f63] ring-1 ring-[#168f63]" : "border-slate-200"}`}>
                {plan.popular && <span className="absolute right-5 top-5 rounded-full bg-[#e6f6ef] px-3 py-1 text-[10px] font-black uppercase tracking-wider text-[#168f63]">{t.popularBadge}</span>}
                <p className="text-sm font-black text-slate-950">{plan.name}</p>
                <p className="mt-1 text-xs text-slate-500">{plan.subtitle}</p>
                <div className="mt-6 flex items-end gap-1">
                  <span className="pb-2 text-lg font-bold">{t.currency}</span>
                  <span className="text-5xl font-black tracking-tight">{plan.price}</span>
                  <span className="pb-2 text-xs text-slate-500">{t.period}</span>
                </div>
                <p className="mt-2 text-sm font-bold text-slate-700">{plan.devices}</p>
                <div className="my-6 h-px bg-slate-100" />
                <ul className="space-y-3">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-sm text-slate-600"><CheckIcon /><span>{feature}</span></li>
                  ))}
                </ul>
                <button
                  onClick={() => openCheckout(plan)}
                  className={`mt-7 w-full rounded-xl py-3.5 text-sm font-bold transition cursor-pointer ${plan.popular ? "bg-[#168f63] text-white hover:bg-[#117b54]" : "border border-slate-200 text-slate-800 hover:border-slate-300 hover:bg-slate-50"}`}
                >
                  {t.btnChoosePlan}
                </button>
              </article>
            ))}
          </div>
        </section>

        {/* Support */}
        <section id="support" className="bg-slate-950 text-white">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-5 py-10 text-center lg:flex-row lg:px-8 lg:text-left">
            <div>
              <p className="text-lg font-bold">{t.supportTitle}</p>
              <p className="mt-1 text-sm text-slate-400">{t.supportSubtitle}</p>
            </div>
            <a href="tel:+992904410414" className="rounded-xl border border-white/15 px-5 py-3 text-sm font-bold transition hover:bg-white hover:text-slate-950">+992 904 41 04 14</a>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 py-7 text-sm text-slate-500 sm:flex-row lg:px-8">
          <div className="flex items-center gap-2 font-bold text-slate-800">
            <ShieldIcon className="h-5 w-5 text-[#168f63]" />
            Antivirus.tj
          </div>
          <p>{t.footerCopyright}</p>
          <div className="flex items-center gap-4">
            {/* Language switch in footer */}
            <div className="flex items-center rounded-lg bg-slate-100 p-0.5 border border-slate-200 text-xs">
              <button
                onClick={() => changeLanguage("tg")}
                className={`px-2 py-0.5 font-bold rounded ${
                  lang === "tg" ? "bg-white text-[#168f63] shadow-xs" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Тоҷикӣ
              </button>
              <button
                onClick={() => changeLanguage("ru")}
                className={`px-2 py-0.5 font-bold rounded ${
                  lang === "ru" ? "bg-white text-[#168f63] shadow-xs" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Русский
              </button>
              <button
                onClick={() => changeLanguage("en")}
                className={`px-2 py-0.5 font-bold rounded ${
                  lang === "en" ? "bg-white text-[#168f63] shadow-xs" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                English
              </button>
            </div>

            <span
              onClick={handleSecretTrigger}
              className="text-slate-500 cursor-pointer select-none text-xs"
              title="Antivirus.tj"
            >
              © 2026 Antivirus.tj
            </span>

            {isAdmin && (
              <button
                onClick={() => {
                  setIsAdminModalOpen(true);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="text-emerald-700 hover:text-emerald-900 font-bold cursor-pointer flex items-center gap-1 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 text-xs"
              >
                <span>⚙️</span> {t.footerAdminActiveBtn}
              </button>
            )}
          </div>
        </div>
      </footer>

      {/* Floating Admin Quick-Access button when logged in */}
      {isAdmin && !isAdminModalOpen && (
        <button
          onClick={() => setIsAdminModalOpen(true)}
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-2xl bg-[#168f63] px-4 py-3 text-xs font-extrabold text-white shadow-xl shadow-emerald-950/30 border border-emerald-400 hover:bg-[#117b54] transition hover:scale-105 cursor-pointer"
        >
          <span className="animate-pulse">⚙️</span> Панели Админ
        </button>
      )}

      {/* Admin Panel Modal */}
      {isAdmin && isAdminModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm p-4 sm:p-6 flex items-center justify-center overflow-auto">
          <div className="bg-white w-full max-w-5xl rounded-3xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col border border-slate-200">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-6 border-b border-slate-200 bg-slate-50 gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-[#168f63] p-1.5 text-white"><ShieldIcon className="h-5 w-5" /></span>
                  <h2 className="text-2xl font-black text-slate-900">{t.adminHeaderTitle}</h2>
                </div>
                <p className="text-xs text-slate-500 mt-1">{t.adminHeaderSubtitle}</p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={() => setIsAdminModalOpen(false)}
                  className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 transition cursor-pointer flex items-center gap-1.5 shadow-sm"
                >
                  <span>👁️</span> Сайти асосӣ
                </button>
                <button
                  onClick={handleLogout}
                  className="rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700 transition cursor-pointer shadow-sm"
                >
                  {t.adminLogoutBtn}
                </button>
              </div>
            </div>

            {/* Admin Tabs */}
            <div className="flex border-b border-slate-200 bg-white px-6 pt-3 gap-2">
              <button
                onClick={() => setAdminTab("apps")}
                className={`py-3 px-4 font-bold text-sm border-b-2 transition flex items-center gap-2 cursor-pointer ${
                  adminTab === "apps"
                    ? "border-[#168f63] text-[#168f63]"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                <span>💻 📱</span> {t.adminTabApps} ({apps.length})
              </button>
              <button
                onClick={() => setAdminTab("orders")}
                className={`py-3 px-4 font-bold text-sm border-b-2 transition flex items-center gap-2 cursor-pointer ${
                  adminTab === "orders"
                    ? "border-[#168f63] text-[#168f63]"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                <span>📋</span> {t.adminTabOrders} ({orders.length})
              </button>
              <button
                onClick={() => setAdminTab("videos")}
                className={`py-3 px-4 font-bold text-sm border-b-2 transition cursor-pointer ${adminTab === "videos" ? "border-[#168f63] text-[#168f63]" : "border-transparent text-slate-500 hover:text-slate-800"}`}
              >
                🎬 {lang === "en" ? "Videos" : "Видео"} ({videos.length})
              </button>
            </div>

            {adminTab === "videos" && (
              <div className="p-6 overflow-auto flex-1 space-y-5">
                <form onSubmit={uploadVideo} className="space-y-4 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4">
                  <p className="text-sm text-slate-700">{lang === "tg" ? "Видео танҳо дар ҳамин браузер нигоҳ дошта мешавад ва ба дигарон намоён нест." : lang === "ru" ? "Видео хранится только в этом браузере и недоступно другим." : "Videos are stored only in this browser and are not visible to others."}</p>
                  <label className="block text-sm font-bold text-slate-800">
                    {lang === "tg" ? "Файли видео (MP4 ё WebM, то 50 MB)" : lang === "ru" ? "Видеофайл (MP4 или WebM, до 50 MB)" : "Video file (MP4 or WebM, up to 50 MB)"}
                    <input type="file" accept="video/mp4,video/webm" required onChange={(e) => setVideoFile(e.target.files?.[0] ?? null)} className="mt-2 block w-full text-sm" />
                  </label>
                  <button disabled={videoBusy || videosLoading} className="rounded-xl bg-[#168f63] px-4 py-2 text-sm font-bold text-white disabled:opacity-50">{videoBusy || videosLoading ? "..." : lang === "tg" ? "Бор кардани видео" : lang === "ru" ? "Загрузить видео" : "Upload video"}</button>
                </form>
                {videoMessage && <p role="status" className="text-sm text-slate-700">{videoMessage}</p>}
                <div className="grid gap-4 sm:grid-cols-2">
                  {videos.map((video) => (
                    <div key={video.id} className="rounded-2xl border border-slate-200 p-3">
                      <video controls preload="metadata" src={video.url} className="w-full rounded-xl bg-slate-900" />
                      <button type="button" disabled={videoBusy} onClick={() => deleteVideo(video.id)} className="mt-2 rounded-lg bg-red-600 px-3 py-2 text-xs font-bold text-white disabled:opacity-50">{lang === "tg" ? "Нест кардан" : lang === "ru" ? "Удалить" : "Delete"}</button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Content Tab 1: Apps Management */}
            {adminTab === "apps" && (
              <div className="p-6 overflow-auto flex-1 space-y-5">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-emerald-50/60 p-4 rounded-2xl border border-emerald-100">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">{t.adminAppsBannerTitle}</h3>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {t.adminAppsBannerDesc}
                    </p>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    <button
                      onClick={() => openAddAppModal("pc")}
                      className="rounded-xl bg-[#168f63] text-white px-3.5 py-2 text-xs font-bold hover:bg-[#117b54] transition cursor-pointer flex items-center gap-1.5 shadow-sm"
                    >
                      <WindowsIcon className="h-3.5 w-3.5" /> {t.adminBtnAddPc}
                    </button>
                    <button
                      onClick={() => openAddAppModal("android")}
                      className="rounded-xl bg-emerald-800 text-white px-3.5 py-2 text-xs font-bold hover:bg-emerald-900 transition cursor-pointer flex items-center gap-1.5 shadow-sm"
                    >
                      <AndroidIcon className="h-3.5 w-3.5" /> {t.adminBtnAddAndroid}
                    </button>
                  </div>
                </div>

                {/* Filter and reset */}
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex gap-1.5 bg-slate-100 p-1 rounded-xl">
                    <button
                      onClick={() => setAppFilter("all")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                        appFilter === "all" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {t.adminFilterAll} ({apps.length})
                    </button>
                    <button
                      onClick={() => setAppFilter("pc")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer ${
                        appFilter === "pc" ? "bg-white text-blue-700 shadow-sm" : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      <WindowsIcon className="h-3.5 w-3.5" /> {t.adminFilterPc} ({apps.filter((a) => a.platform === "pc").length})
                    </button>
                    <button
                      onClick={() => setAppFilter("android")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer ${
                        appFilter === "android" ? "bg-white text-emerald-700 shadow-sm" : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      <AndroidIcon className="h-3.5 w-3.5" /> {t.adminFilterAndroid} ({apps.filter((a) => a.platform === "android").length})
                    </button>
                  </div>

                  <button
                    onClick={restoreDefaultApps}
                    className="text-xs font-bold text-slate-500 hover:text-slate-800 transition cursor-pointer"
                  >
                    {t.adminBtnResetDefaults}
                  </button>
                </div>

                {/* Apps list */}
                <div className="grid gap-3">
                  {filteredApps.map((app) => (
                    <div
                      key={app.id}
                      className={`p-4 rounded-2xl border transition flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${
                        app.isActive ? "bg-white border-slate-200 shadow-sm" : "bg-slate-50/70 border-slate-200 opacity-60"
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div
                          className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl text-xl font-bold ${
                            app.platform === "pc"
                              ? "bg-blue-50 text-blue-600 border border-blue-100"
                              : "bg-emerald-50 text-[#168f63] border border-emerald-100"
                          }`}
                        >
                          {app.platform === "pc" ? <WindowsIcon className="h-6 w-6" /> : <AndroidIcon className="h-6 w-6" />}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="font-bold text-slate-900 text-sm truncate">{app.name}</h4>
                            <span
                              className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md ${
                                app.platform === "pc" ? "bg-blue-100 text-blue-800" : "bg-emerald-100 text-emerald-800"
                              }`}
                            >
                              {app.platform === "pc" ? "PC (EXE)" : "Android (APK)"}
                            </span>
                            <span className="text-[11px] font-mono text-slate-500 font-bold">{app.version}</span>
                            <span className="text-[11px] text-slate-500">({app.size})</span>
                          </div>
                          <p className="text-xs text-slate-500 mt-1 line-clamp-1">{app.description}</p>
                          <p className="text-[11px] font-mono text-emerald-700 mt-0.5 truncate max-w-lg">
                            {app.fileName ? `📁 Файл: ${app.fileName}` : `🔗 URL: ${app.downloadUrl}`}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                        <button
                          onClick={() => toggleAppActive(app.id)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                            app.isActive
                              ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                              : "bg-slate-200 text-slate-600 hover:bg-slate-300"
                          }`}
                        >
                          {app.isActive ? `✓ ${t.adminBtnActive}` : `✕ ${t.adminBtnInactive}`}
                        </button>
                        <button
                          onClick={() => openEditAppModal(app)}
                          className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 transition cursor-pointer"
                        >
                          ✏️ {t.adminBtnEdit}
                        </button>
                        <button
                          onClick={() => deleteApp(app.id)}
                          className="px-3 py-1.5 rounded-xl text-xs font-bold bg-red-50 text-red-600 hover:bg-red-100 transition cursor-pointer"
                        >
                          🗑️ {t.adminBtnDelete}
                        </button>
                      </div>
                    </div>
                  ))}

                  {filteredApps.length === 0 && (
                    <div className="text-center py-10 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                      <p className="text-sm font-bold text-slate-600">{t.adminEmptyApps}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Content Tab 2: Orders */}
            {adminTab === "orders" && (
              <div className="p-6 overflow-auto flex-1 space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    {t.adminTabOrders} ({orders.length})
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 overflow-hidden bg-white">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-[11px] font-black uppercase tracking-wider text-slate-500 border-b border-slate-200">
                      <tr>
                        <th className="p-3.5">{t.adminColClient}</th>
                        <th className="p-3.5">{t.adminColPhone}</th>
                        <th className="p-3.5">{t.adminColPlan}</th>
                        <th className="p-3.5">{t.adminColDate}</th>
                        <th className="p-3.5">{t.adminColStatus}</th>
                        <th className="p-3.5 text-right">{t.adminColActions}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {orders.map((o) => (
                        <tr key={o.id} className="hover:bg-slate-50/50">
                          <td className="p-3.5 font-bold text-slate-900">{o.name}</td>
                          <td className="p-3.5 font-mono text-slate-600">{o.phone}</td>
                          <td className="p-3.5">
                            <span className="rounded-md bg-emerald-50 px-2 py-1 text-xs font-bold text-[#168f63]">
                              {o.plan}
                            </span>
                          </td>
                          <td className="p-3.5 text-xs text-slate-500">{o.timestamp}</td>
                          <td className="p-3.5">
                            <button
                              onClick={() => toggleOrderStatus(o.id)}
                              className={`rounded-full px-2.5 py-1 text-xs font-bold transition cursor-pointer ${
                                o.status === "Нав"
                                  ? "bg-amber-100 text-amber-800 hover:bg-amber-200"
                                  : "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                              }`}
                            >
                              {o.status === "Нав" ? t.adminStatusNew : t.adminStatusDone}
                            </button>
                          </td>
                          <td className="p-3.5 text-right">
                            <button
                              onClick={() => deleteOrder(o.id)}
                              className="text-xs font-bold text-red-500 hover:text-red-700 cursor-pointer"
                            >
                              {t.adminBtnDelete}
                            </button>
                          </td>
                        </tr>
                      ))}
                      {orders.length === 0 && (
                        <tr>
                          <td colSpan={6} className="p-8 text-center text-sm text-slate-500">
                            {t.adminEmptyOrders}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* App Add/Edit Modal */}
      {isAppModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm p-4 flex items-center justify-center overflow-auto">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden border border-slate-200 max-h-[95vh] flex flex-col">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-emerald-100 text-[#168f63]">
                  {formPlatform === "pc" ? <WindowsIcon className="h-5 w-5" /> : <AndroidIcon className="h-5 w-5" />}
                </span>
                <h3 className="font-black text-slate-900 text-lg">
                  {editingAppId ? t.appModalTitleEdit : t.appModalTitleAdd}
                </h3>
              </div>
              <button
                onClick={() => setIsAppModalOpen(false)}
                className="grid h-8 w-8 place-items-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 cursor-pointer font-bold"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSaveAppSubmit} className="p-5 overflow-auto flex-1 space-y-4">
              {/* File Upload Mode Selector */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Файли барнома (Файл ё URL)
                </label>
                <div className="flex gap-2 p-1 bg-slate-100 rounded-xl text-xs font-bold text-slate-600 mb-2">
                  <button
                    type="button"
                    onClick={() => setUploadMode("file")}
                    className={`flex-1 py-1.5 rounded-lg transition flex items-center justify-center gap-1.5 cursor-pointer ${
                      uploadMode === "file" ? "bg-white text-[#168f63] shadow-sm" : "hover:text-slate-900"
                    }`}
                  >
                    <FolderIcon className="h-4 w-4" /> {t.appUploadModeFile}
                  </button>
                  <button
                    type="button"
                    onClick={() => setUploadMode("url")}
                    className={`flex-1 py-1.5 rounded-lg transition flex items-center justify-center gap-1.5 cursor-pointer ${
                      uploadMode === "url" ? "bg-white text-[#168f63] shadow-sm" : "hover:text-slate-900"
                    }`}
                  >
                    <span>🔗</span> {t.appUploadModeUrl}
                  </button>
                </div>

                {/* File picker drop area */}
                {uploadMode === "file" && (
                  <div>
                    {!selectedFileName ? (
                      <div
                        onDragOver={(e) => {
                          e.preventDefault();
                          setIsDraggingFile(true);
                        }}
                        onDragLeave={() => setIsDraggingFile(false)}
                        onDrop={handleFileDrop}
                        onClick={() => fileInputRef.current?.click()}
                        className={`border-2 border-dashed rounded-2xl p-5 text-center cursor-pointer transition ${
                          isDraggingFile
                            ? "border-[#168f63] bg-emerald-50 scale-[0.99]"
                            : "border-emerald-200 bg-emerald-50/40 hover:bg-emerald-50 hover:border-emerald-400"
                        }`}
                      >
                        <div className="mx-auto mb-2 grid h-12 w-12 place-items-center rounded-2xl bg-emerald-100 text-[#168f63]">
                          <FolderIcon className="h-6 w-6" />
                        </div>
                        <p className="text-sm font-bold text-slate-800">
                          {t.appDropAreaTitle}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          {t.appDropAreaDesc}
                        </p>
                        <div className="mt-3">
                          <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#168f63] px-3.5 py-1.5 text-xs font-bold text-white shadow-sm">
                            <FolderIcon className="h-3.5 w-3.5" /> {t.appBtnOpenFolder}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-2xl border border-emerald-300 bg-emerald-50/70 p-4">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-3">
                            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-600 text-white shadow-sm">
                              {formPlatform === "pc" ? <WindowsIcon className="h-5 w-5" /> : <AndroidIcon className="h-5 w-5" />}
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs text-emerald-800 font-bold flex items-center gap-1">
                                <span>✓</span> {t.appFileSelectedTag}
                              </p>
                              <p className="text-sm font-black text-slate-900 truncate font-mono mt-0.5">
                                {selectedFileName}
                              </p>
                              <div className="flex items-center gap-2 mt-1 text-[11px] font-semibold text-slate-600">
                                <span className="bg-white/80 px-2 py-0.5 rounded border border-emerald-200">
                                  {formSize}
                                </span>
                                <span className="bg-white/80 px-2 py-0.5 rounded border border-emerald-200 uppercase font-mono">
                                  {formFileType}
                                </span>
                                <span className="bg-emerald-100 text-emerald-900 px-2 py-0.5 rounded font-bold">
                                  {formPlatform === "pc" ? "Windows" : "Android"}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="mt-3 pt-2.5 border-t border-emerald-200/80 flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="px-2.5 py-1 text-xs font-bold text-[#168f63] bg-white rounded-lg border border-emerald-200 hover:bg-emerald-50 cursor-pointer"
                          >
                            {t.appBtnChangeFile}
                          </button>
                          <button
                            type="button"
                            onClick={removeSelectedFile}
                            className="px-2.5 py-1 text-xs font-bold text-red-600 bg-white rounded-lg border border-red-200 hover:bg-red-50 cursor-pointer"
                          >
                            {t.appBtnRemoveFile}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Platform selector */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                  {t.appPlatformLabel}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setFormPlatform("pc");
                      if (!editingAppId && !selectedFileName) {
                        setFormFileType(".exe");
                      }
                    }}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition ${
                      formPlatform === "pc"
                        ? "border-[#168f63] bg-emerald-50 text-[#168f63]"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <WindowsIcon className="h-4 w-4" /> Компютер (Windows)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFormPlatform("android");
                      if (!editingAppId && !selectedFileName) {
                        setFormFileType(".apk");
                      }
                    }}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition ${
                      formPlatform === "android"
                        ? "border-[#168f63] bg-emerald-50 text-[#168f63]"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <AndroidIcon className="h-4 w-4" /> Android (APK)
                  </button>
                </div>
              </div>

              {/* App Name */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                  {t.appNameLabel}
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder={t.appNamePlaceholder}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#168f63] focus:ring-2 focus:ring-emerald-100 font-semibold"
                />
              </div>

              {/* Version & Size & FileType */}
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                    {t.appVersionLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={formVersion}
                    onChange={(e) => setFormVersion(e.target.value)}
                    placeholder="v3.4.2"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none transition focus:border-[#168f63] focus:ring-2 focus:ring-emerald-100 font-mono text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                    {t.appSizeLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={formSize}
                    onChange={(e) => setFormSize(e.target.value)}
                    placeholder="52 MB"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none transition focus:border-[#168f63] focus:ring-2 focus:ring-emerald-100 font-bold text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                    {t.appFileTypeLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={formFileType}
                    onChange={(e) => setFormFileType(e.target.value)}
                    placeholder=".exe"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none transition focus:border-[#168f63] focus:ring-2 focus:ring-emerald-100 font-mono text-xs font-bold"
                  />
                </div>
              </div>

              {/* Download URL / Path */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                  {t.appDownloadUrlLabel}
                </label>
                <input
                  type="text"
                  required
                  value={formDownloadUrl}
                  onChange={(e) => setFormDownloadUrl(e.target.value)}
                  placeholder="https://antivirus.tj/downloads/antivirus-pc-setup.exe"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#168f63] focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                  {t.appDescLabel}
                </label>
                <textarea
                  rows={2}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder={t.appDescPlaceholder}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none transition focus:border-[#168f63] focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              {/* Active Toggle */}
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="formIsActive"
                  checked={formIsActive}
                  onChange={(e) => setFormIsActive(e.target.checked)}
                  className="h-4 w-4 accent-[#168f63] rounded cursor-pointer"
                />
                <label htmlFor="formIsActive" className="text-xs font-bold text-slate-700 cursor-pointer">
                  {t.appActiveCheckbox}
                </label>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 flex gap-2">
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-[#168f63] py-2.5 text-sm font-bold text-white hover:bg-[#117b54] transition cursor-pointer shadow-md shadow-emerald-700/20"
                >
                  {editingAppId ? t.appBtnSave : t.appBtnAdd}
                </button>
                <button
                  type="button"
                  onClick={() => setIsAppModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  {t.appBtnCancel}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Login Modal */}
      {isLoginModalOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-4 backdrop-blur-sm" role="dialog" aria-modal="true">
          <div className="relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <button
              onClick={() => {
                setIsLoginModalOpen(false);
                setLoginError("");
              }}
              className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full bg-slate-100 text-lg hover:bg-slate-200 cursor-pointer"
              aria-label="Пӯшидан"
            >
              ×
            </button>
            <div className="text-center mb-5">
              <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-xl bg-emerald-50 text-[#168f63]">
                <ShieldIcon className="h-7 w-7" />
              </div>
              <h2 className="text-xl font-black text-slate-900">{t.loginTitle}</h2>
              <p className="text-xs text-slate-500 mt-1">{t.loginSubtitle}</p>
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                  {t.loginPassLabel}
                </label>
                <input
                  type="password"
                  required
                  autoFocus
                  value={loginPassword}
                  onChange={(e) => {
                    setLoginPassword(e.target.value);
                    setLoginError("");
                  }}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#168f63] focus:ring-2 focus:ring-emerald-100"
                  placeholder={t.loginPassPlaceholder}
                />
              </div>

              {loginError && (
                <div className="rounded-lg bg-red-50 border border-red-200 p-2.5 text-xs text-red-600 font-semibold">
                  {loginError}
                </div>
              )}

              <div className="pt-2 flex flex-col gap-2">
                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#168f63] py-3 text-sm font-bold text-white transition hover:bg-[#117b54] cursor-pointer shadow-md shadow-emerald-700/20"
                >
                  {t.loginBtnSubmit}
                </button>
                <button
                  type="button"
                  onClick={() => setIsLoginModalOpen(false)}
                  className="w-full rounded-xl border border-slate-200 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  {t.loginBtnCancel}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Checkout Modal */}
      {selectedPlan && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-4 backdrop-blur-sm" role="dialog" aria-modal="true">
          <div className="relative w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <button
              onClick={() => setSelectedPlan(null)}
              className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full bg-slate-100 text-lg hover:bg-slate-200 cursor-pointer"
              aria-label="Пӯшидан"
            >
              ×
            </button>

            {!submitted ? (
              <>
                <p className="text-xs font-black uppercase tracking-widest text-[#168f63]">{t.checkoutPlanLabel}</p>
                <h3 className="mt-1 text-2xl font-black text-slate-900">{selectedPlan.name}</h3>
                <p className="mt-1 text-sm text-slate-500">{selectedPlan.subtitle}</p>

                <div className="my-6 flex items-baseline gap-1 rounded-2xl bg-emerald-50/70 p-4">
                  <span className="text-sm font-bold text-emerald-800">{t.currency}</span>
                  <span className="text-4xl font-black tracking-tight text-emerald-950">{selectedPlan.price}</span>
                  <span className="text-xs text-emerald-700">{t.period} • {selectedPlan.devices}</span>
                </div>

                <form onSubmit={handleOrderSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">{t.checkoutNameLabel}</label>
                    <input
                      name="name"
                      type="text"
                      required
                      placeholder={t.checkoutNamePlaceholder}
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#168f63] focus:ring-2 focus:ring-emerald-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">{t.checkoutPhoneLabel}</label>
                    <input
                      name="phone"
                      type="tel"
                      required
                      placeholder={t.checkoutPhonePlaceholder}
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#168f63] focus:ring-2 focus:ring-emerald-100"
                    />
                  </div>

                  <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
                    <CheckIcon /> {t.checkoutSecureNote}
                  </p>

                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[#168f63] py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-[#117b54] cursor-pointer"
                  >
                    {t.checkoutBtnSubmit}
                  </button>
                </form>
              </>
            ) : (
              <div className="text-center py-4">
                <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-emerald-100 text-[#168f63]">
                  <CheckIcon />
                </div>
                <h3 className="text-2xl font-black text-slate-900">{t.checkoutSuccessTitle}</h3>
                <p className="mt-2 text-sm text-slate-600">
                  {t.checkoutSuccessDesc}
                </p>
                <button
                  onClick={() => setSelectedPlan(null)}
                  className="mt-6 w-full rounded-xl bg-slate-900 py-3 text-sm font-bold text-white hover:bg-slate-800 transition cursor-pointer"
                >
                  {t.checkoutBtnBack}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
