import React, { useMemo, useState, useRef, useEffect } from "react";
import {
  Search,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  PlusCircle,
  Pencil,
  Trash2,
  UserRound,
  LogOut,
  CalendarDays
} from "lucide-react";

import {
  FaXTwitter,
  FaFacebookF,
  FaYoutube,
  FaInstagram,
  FaLinkedinIn,
  FaThreads
} from "react-icons/fa6";

import {
  getNotices,
  getAdminNotices,
  getCategoryOptions,
  addNotice,
  updateNotice,
  getAdminLinks,
  getExternalLinkOptions,
  addLink,
  updateLink,
  getAdminBanners,
  addBanner,
  updateBanner
} from "../api";
import RecruitmentCard from "../components/RecruitmentCard";
import { getPublicationDay } from "../utils/recruitmentUtils";
import "../styles/admin.css";
import "../styles/recruitment.css";



const normalizeCategories = (categories) => {
  if (Array.isArray(categories)) {
    return categories.map(String).map(x => x.trim()).filter(Boolean);
  }

  if (typeof categories === "string" && categories.trim()) {
    try {
      const parsed = JSON.parse(categories);

      if (Array.isArray(parsed)) {
        return parsed.map(String).map(x => x.trim()).filter(Boolean);
      }
    } catch {
      // Support existing comma-separated values.
    }

    return categories.split(",").map(x => x.trim()).filter(Boolean);
  }

  return [];
};

function RecruitmentPage({
  user = {},
  onAddNotice,
  onUpdateNotice,
  onDeleteNotice,
  onLogout
}) {
    
  const categoryDropdownRef = useRef(null);
  const [query, setQuery] = useState("");
  const [sortNewest, setSortNewest] = useState(true);
  const [notices, setNotices] = useState([]);
  const [adminNotices, setAdminNotices] = useState([]);
  const [masterCategories, setMasterCategories] = useState([]);
const [categoriesLoading, setCategoriesLoading] = useState(false);
  const [adminError, setAdminError] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  const [banners, setBanners] = useState([]);
const [bannersLoading, setBannersLoading] = useState(false);
const [bannerSaving, setBannerSaving] = useState(false);
const [bannerError, setBannerError] = useState("");
const [bannerSuccess, setBannerSuccess] = useState("");
const [bannerEditId, setBannerEditId] = useState(null);
const [bannerModalMode, setBannerModalMode] = useState(null);

const openAddBannerModal = () => {
  resetBannerForm();
  setBannerModalMode("add");
};

const openUpdateBannerModal = () => {
  resetBannerForm();
  setBannerModalMode("update");
};

const closeBannerModal = () => {
  if (bannerSaving) return;

  setBannerModalMode(null);
  resetBannerForm();
};
const getInitialBannerForm = () => {
  const today = new Date();

  const formatDate = (date) => {
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();

    return `${day}/${month}/${year}`;
  };

  const startDate = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  const endDate = new Date(
    startDate.getFullYear(),
    startDate.getMonth() + 1,
    startDate.getDate()
  );

  // Handle month-end overflow.
  if (endDate.getDate() !== startDate.getDate()) {
    endDate.setDate(0);
  }

  return {
    messageEn: "",
    messageHi: "",
    linkUrl: "",
    publicationDate: formatDate(startDate),
    publicationEndDate: formatDate(endDate),
    isActive: true,
    displayOrder: 1
  };
};

const [bannerForm, setBannerForm] = useState(getInitialBannerForm);

const handleBannerFormChange = (event) => {
  const { name, value, type, checked } = event.target;

  setBannerForm(previous => ({
    ...previous,
    [name]: type === "checkbox" ? checked : value
  }));

  setBannerError("");
  setBannerSuccess("");
};

const resetBannerForm = () => {
  setBannerEditId(null);
  setBannerForm(getInitialBannerForm());
  setBannerError("");
  setBannerSuccess("");
};

const loadAdminBanners = async () => {
  try {
    setBannersLoading(true);
    setBannerError("");

    const result = await getAdminBanners();
    setBanners(Array.isArray(result) ? result : []);
  } catch (err) {
    console.error("Unable to load information banners:", err);
    setBannerError(err.message || "Unable to load information banners.");
  } finally {
    setBannersLoading(false);
  }
};

const startEditBanner = (banner) => {
  setBannerEditId(banner.id);

  setBannerForm({
    messageEn: banner.messageEn || "",
    messageHi: banner.messageHi || "",
    linkUrl: banner.linkUrl || "",
    publicationDate: fromApiDate(banner.publicationDate),
    publicationEndDate: fromApiDate(banner.publicationEndDate),
    isActive: banner.isActive !== false,
    displayOrder: banner.displayOrder ?? 1
  });

  setBannerError("");
  setBannerSuccess("");
};

const handleBannerSubmit = async (event) => {
  event.preventDefault();

  setBannerError("");
  setBannerSuccess("");

  if (!bannerForm.messageEn.trim()) {
    setBannerError("English banner message is required.");
    return;
  }

  if (!bannerForm.messageHi.trim()) {
    setBannerError("Hindi banner message is required.");
    return;
  }

  const startDate = parseDate(bannerForm.publicationDate);
  const endDate = parseDate(bannerForm.publicationEndDate);

  if (!startDate || !endDate) {
    setBannerError("Enter valid dates in DD/MM/YYYY format.");
    return;
  }

  if (endDate < startDate) {
    setBannerError("Publication end date cannot be earlier than start date.");
    return;
  }

  const linkUrl = bannerForm.linkUrl.trim();

  if (linkUrl) {
    try {
      const parsedUrl = new URL(linkUrl);

      if (!["http:", "https:"].includes(parsedUrl.protocol)) {
        throw new Error();
      }
    } catch {
      setBannerError("Enter a valid HTTP or HTTPS hyperlink.");
      return;
    }
  }

  const displayOrder = Number(bannerForm.displayOrder);

  if (!Number.isInteger(displayOrder) || displayOrder < 0) {
    setBannerError("Display order must be a non-negative whole number.");
    return;
  }

  const payload = {
    messageEn: bannerForm.messageEn.trim(),
    messageHi: bannerForm.messageHi.trim(),
    linkUrl: linkUrl || null,
    publicationDate: toApiDate(bannerForm.publicationDate),
    publicationEndDate: toApiDate(bannerForm.publicationEndDate),
    isActive: bannerForm.isActive,
    displayOrder
  };

  try {
    setBannerSaving(true);

    const successMessage = bannerEditId
  ? "Information banner updated successfully."
  : "Information banner added successfully.";

if (bannerEditId) {
  await updateBanner(bannerEditId, payload);
} else {
  await addBanner(payload);
}

resetBannerForm();
setBannerSuccess(successMessage);

await loadAdminBanners();
  } catch (err) {
    console.error("Banner save error:", err);
    setBannerError(err.message || "Unable to save the information banner.");
  } finally {
    setBannerSaving(false);
  }
};

  const logoTrackRef = useRef(null);
  const linkEditorRef = useRef(null);
  const formatDateLabel = (date) => {
    if (!date) return "";

    const [year, month, day] = date.split("-").map(Number);

    return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };
const categoryOptions = masterCategories.map(
  category => category.categoryName
);


  const importantLinks = [
    {
      name: "National Informatics Centre",
      url: "https://www.nic.gov.in/",
      logo: `${process.env.PUBLIC_URL}/images/BILINGUAL _SQUARE_NIC_Logo_blue_bg-01.png`
    },
    {
      name: "Digital India",
      url: "https://www.digitalindia.gov.in/",
      logo: "https://cdnbbsr.s3waas.gov.in/s3dcf6070a4ab7f3afbfd2809173e0824b/uploads/2024/09/202410071237026647.svg"
    },
    {
      name: "Gov Mail",
      url: "https://email.gov.in/",
      logo: "https://cdnbbsr.s3waas.gov.in/s3dcf6070a4ab7f3afbfd2809173e0824b/uploads/2024/09/20241007439580567.svg"
    },
    {
      name: "MeitY",
      url: "https://www.meity.gov.in/",
      logo: "https://cdnbbsr.s3waas.gov.in/s3dcf6070a4ab7f3afbfd2809173e0824b/uploads/2024/09/20241023484739963.svg"
    },
    {
      name: "MyGov",
      url: "https://www.mygov.in/",
      logo: "https://cdnbbsr.s3waas.gov.in/s3dcf6070a4ab7f3afbfd2809173e0824b/uploads/2024/09/20241007288926483.svg"
    },
    {
      name: "National Knowledge Network",
      url: "https://nkn.gov.in/en/",
      logo: "https://cdnbbsr.s3waas.gov.in/s3dcf6070a4ab7f3afbfd2809173e0824b/uploads/2024/09/202410071778427802.svg"
    },
    {
      name: "ServicePlus",
      url: "https://serviceonline.gov.in/",
      logo: "https://cdnbbsr.s3waas.gov.in/s3dcf6070a4ab7f3afbfd2809173e0824b/uploads/2024/09/202410071058783241.svg"
    },
    {
      name: "National Portal of India",
      url: "https://www.india.gov.in/",
      logo: "https://cdnbbsr.s3waas.gov.in/s3dcf6070a4ab7f3afbfd2809173e0824b/uploads/2024/09/20241009722649360.svg"
    },
    {
      name: "Jeevan Pramaan",
      url: "https://jeevanpramaan.gov.in/",
      logo: "https://cdnbbsr.s3waas.gov.in/s3dcf6070a4ab7f3afbfd2809173e0824b/uploads/2024/09/20241007750332776.svg"
    }
  ];

  const scrollLogos = (direction) => {
    if (logoTrackRef.current) {
      logoTrackRef.current.scrollBy({
        left: direction * 300,
        behavior: "smooth"
      });
    }
  };

  const filteredRecords = useMemo(() => {
    const q = query.trim().toLowerCase();

    return adminNotices
      .filter((item) =>
        !q ||
        [
          item.advertisementNo,
          item.titleHi,
          item.titleEn,
          ...(item.links || []).flatMap((link) => [
            link.labelHi,
            link.labelEn
          ])
        ]
          .join(" ")
          .toLowerCase()
          .includes(q)
      )
      .slice()
      .sort((a, b) => {
        const dateA = getPublicationDay(a.publicationDate);
        const dateB = getPublicationDay(b.publicationDate);

        if (dateA === null && dateB === null) return 0;
        if (dateA === null) return 1;
        if (dateB === null) return -1;

        return sortNewest ? dateB - dateA : dateA - dateB;
      });
  }, [adminNotices, query, sortNewest]);

  const handleAction = (callback, actionName) => {
    if (callback) {
      callback();
    } else {
      alert(`${actionName} functionality will be connected to the backend.`);
    }
  };

  const getInitialNoticeForm = () => {
    const today = new Date();

    const formatDate = (date) => {
      const day = String(date.getDate()).padStart(2, "0");
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const year = date.getFullYear();

      return `${day}/${month}/${year}`;
    };

    const startDate = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate()
    );


    

    const endDate = new Date(
      startDate.getFullYear(),
      startDate.getMonth() + 1,
      startDate.getDate()
    );

    // Handle month-end overflow (e.g. January 31).
    if (endDate.getDate() !== startDate.getDate()) {
      endDate.setDate(0);
    }

    return {
      advertisementNo: "",
      titleEn: "",
      titleHi: "",
      categories: [],
      publicationDate: formatDate(startDate),
      publicationEndDate: formatDate(endDate),
      isActive: true
    };
  };

  const toApiDate = (dateString) => {
    if (!dateString) return null;

    const [day, month, year] = dateString.split("/");

    return `${year}-${month}-${day}`;
  };

  const fromApiDate = (dateString) => {
    if (!dateString) return "";

    const [year, month, day] = dateString.split("-");

    return `${day}/${month}/${year}`;
  };

  const parseDate = (dateString) => {
    if (!dateString) return null;

    const [day, month, year] = dateString.split("/").map(Number);

    const date = new Date(year, month - 1, day);

    // Reject invalid dates such as 31/02/2027.
    if (
      date.getDate() !== day ||
      date.getMonth() !== month - 1 ||
      date.getFullYear() !== year
    ) {
      return null;
    }

    return date;
  };

  const [modalMode, setModalMode] = useState(null);
  const [selectedNoticeId, setSelectedNoticeId] = useState("");
  // Parent notice publication start date (yyyy-MM-dd)
const noticeStartDate = adminNotices.find(
  notice => String(notice.id) === String(selectedNoticeId)
)?.publicationDate || "";
const noticeEndDate =
  adminNotices.find(
    notice => String(notice.id) === String(selectedNoticeId)
  )?.publicationEndDate || "";
  const [noticeForm, setNoticeForm] = useState(getInitialNoticeForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");

  // Link management state (links are managed independently of notice updates).
  const [noticeLinks, setNoticeLinks] = useState([]);
  const [externalLinkOptions, setExternalLinkOptions] = useState([]);
  const [linksLoading, setLinksLoading] = useState(false);
  const [linkSaving, setLinkSaving] = useState(false);
  const [linkError, setLinkError] = useState("");
  const [linkSuccess, setLinkSuccess] = useState("");
  const [linkEditId, setLinkEditId] = useState(null);
  const [linkEditorOpen, setLinkEditorOpen] = useState(false);

  const [linkForm, setLinkForm] = useState({
    linkType: "pdf",
    labelHi: "",
    labelEn: "",
    href: "",
    file: null,
    publicationDate: "",
    publicationEndDate: "",
    isActive: true
  });

  const openAddModal = () => {
    setNoticeForm(getInitialNoticeForm());
    setSelectedNoticeId("");
    setFormError("");
    setFormSuccess("");
    resetLinkManager();
    setModalMode("add");
  };

  const openUpdateModal = () => {
    setNoticeForm(getInitialNoticeForm());
    setSelectedNoticeId("");
    setFormError("");
    setFormSuccess("");
    resetLinkManager();
    setModalMode("update");
  };

  
const emptyLinkForm = (linkType = "pdf") => {
  const defaultDates = getInitialNoticeForm();

  return {
    linkType,
    labelHi: "",
    labelEn: "",
    href: "",
    file: null,
    publicationDate: defaultDates.publicationDate,
    publicationEndDate: defaultDates.publicationEndDate,
    isActive: true
  };
};


  const resetLinkManager = () => {
    setNoticeLinks([]);
    setExternalLinkOptions([]);
    setLinkEditId(null);
    setLinkEditorOpen(false);
    setLinkForm(emptyLinkForm());
    setLinkError("");
    setLinkSuccess("");
    setLinksLoading(false);
    setLinkSaving(false);
  };
    const loadNoticeLinks = async (noticeId) => {
    if (!noticeId) return;

    setLinksLoading(true);
    setLinkError("");

    try {
      const [links, externalOptions] = await Promise.all([
        getAdminLinks(noticeId),
        getExternalLinkOptions()
      ]);

      setNoticeLinks(Array.isArray(links) ? links : []);
      setExternalLinkOptions(
        Array.isArray(externalOptions) ? externalOptions : []
      );
    } catch (err) {
      console.error("Unable to load notice links:", err);
      setLinkError(err.message || "Unable to load links for this notice.");
    } finally {
      setLinksLoading(false);
    }
  };

  const handleLinkFormChange = (event) => {
    const { name, value, files, type, checked } = event.target;

    setLinkForm((previous) => ({
      ...previous,
      [name]:
        type === "checkbox"
          ? checked
          : name === "file"
            ? (files?.[0] || null)
            : value
    }));

    setLinkError("");
    setLinkSuccess("");
  };

  const startAddLink = () => {
    setLinkEditId(null);
    setLinkEditorOpen(true);
    setLinkForm(emptyLinkForm());
    setLinkError("");
    setLinkSuccess("");
  };

  const startEditLink = (link) => {
    setLinkEditId(link.id);
    setLinkEditorOpen(true);

    setLinkForm({
      linkType: String(link.linkType || link.type || "pdf").toLowerCase(),
      labelHi: link.labelHi || "",
      labelEn: link.labelEn || "",
      href: link.href || "",
      file: null,
 
      publicationDate: fromApiDate(link.publicationDate) || "",
      publicationEndDate: fromApiDate(link.publicationEndDate) || "",
      isActive: link.isActive !== false
    });

    setLinkError("");
    setLinkSuccess("");
  };
  useEffect(() => {
  if (linkEditorOpen && linkEditorRef.current) {
    linkEditorRef.current.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }
}, [linkEditorOpen, linkEditId]);

  const cancelLinkEdit = () => {
    setLinkEditId(null);
    setLinkEditorOpen(false);
    setLinkForm(emptyLinkForm());
    setLinkError("");
    setLinkSuccess("");
  };

  const handleLinkSubmit = async () => {
    setLinkError("");
    setLinkSuccess("");

    if (!selectedNoticeId) {
      setLinkError("Please select a notice before managing its links.");
      return;
    }

    if (!linkForm.labelEn.trim() || !linkForm.labelHi.trim()) {
      setLinkError("Both English and Hindi link labels are required.");
      return;
    }


if (
  noticeStartDate &&
  toApiDate(linkForm.publicationDate) < noticeStartDate
) {
  setLinkError(
    "Link publication start date cannot be earlier than the notice publication start date."
  );
  return;
}


// Link end date cannot exceed parent notice end date.
const linkEndApiDate = toApiDate(linkForm.publicationEndDate);

if (
  noticeEndDate &&
  linkEndApiDate &&
  linkEndApiDate > noticeEndDate
) {
  setLinkError(
    "Link publication end date cannot be later than the notice publication end date."
  );
  return;
}

const startDate = parseDate(linkForm.publicationDate);
const endDate = parseDate(linkForm.publicationEndDate);

if (!startDate || !endDate) {
  setLinkError(
    "Please enter valid publication dates in DD/MM/YYYY format."
  );
  return;
}

if (endDate < startDate) {
  setLinkError(
    "Publication end date cannot be earlier than the start date."
  );
  return;
}


    if (linkForm.linkType === "pdf" && !linkEditId && !linkForm.file) {
      setLinkError("Please select a PDF file.");
      return;
    }

    if (linkForm.linkType === "external" && !linkForm.href) {
      setLinkError("Please select an existing external link.");
      return;
    }

    const payload = {
      labelHi: linkForm.labelHi.trim(),
      labelEn: linkForm.labelEn.trim(),
      publicationDate: toApiDate(linkForm.publicationDate),
      publicationEndDate: toApiDate(linkForm.publicationEndDate),
      isActive: linkForm.isActive,
      ...(linkForm.linkType === "external"
        ? { href: linkForm.href }
        : {}),
      ...(linkForm.file ? { file: linkForm.file } : {}),
      ...(!linkEditId ? { linkType: linkForm.linkType } : {})
    };

    try {
      setLinkSaving(true);

      if (linkEditId) {
        await updateLink(linkEditId, payload);
        setLinkSuccess("Link updated successfully.");
      } else {
        await addLink(selectedNoticeId, payload);
        setLinkSuccess("Link added successfully.");
      }

      // Refresh links displayed inside the admin modal.
const refreshed = await getAdminLinks(selectedNoticeId);
setNoticeLinks(Array.isArray(refreshed) ? refreshed : []);

// Refresh the public recruitment page in the background.
try {
  const publicResult = await getNotices();

  setNotices(
    publicResult.map((notice) => ({
      ...notice,
      dateLabel: formatDateLabel(notice.publicationDate),
      links: (notice.links || []).map((link) => ({
        ...link,
        type: link.type?.toLowerCase()
      }))
    }))
  );
} catch (refreshError) {
  console.error("Public notice refresh failed:", refreshError);
  setLinkSuccess(
    "Link saved successfully, but the public page could not be refreshed."
  );
}

setLinkEditId(null);
setLinkEditorOpen(false);
setLinkForm(emptyLinkForm());
    } catch (err) {
      console.error("Link save error:", err);
      setLinkError(err.message || "Unable to save the link.");
    } finally {
      setLinkSaving(false);
    }
  };

  const handleNoticeSelection = async (id) => {
    setSelectedNoticeId(id);
    setNoticeLinks([]);
    setLinkError("");
    setLinkSuccess("");
    setLinkEditId(null);
    setLinkEditorOpen(false);
    setLinkForm(emptyLinkForm());

    if (id) loadNoticeLinks(id);

    const selected = adminNotices.find(
      (notice) => String(notice.id) === String(id)
    );

    if (!selected) {
      setNoticeForm(getInitialNoticeForm());
      return;
    }

    setNoticeForm({
      advertisementNo: selected.advertisementNo || "",
      titleEn: selected.titleEn || "",
      titleHi: selected.titleHi || "",

      categories: normalizeCategories(selected.categories),

      publicationDate: fromApiDate(selected.publicationDate) || "",
      publicationEndDate: fromApiDate(selected.publicationEndDate) || "",

      isActive: selected.isActive === true
    });

    setFormError("");
    setFormSuccess("");
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setNoticeForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };
const handleCategoryToggle = (category, checked) => {
  setNoticeForm(previous => ({
    ...previous,
    categories: checked
      ? [...(previous.categories || []), category]
      : (previous.categories || []).filter(item => item !== category)
  }));

  // Close dropdown after selection
  document.querySelectorAll(".category-dropdown").forEach(dropdown => {
    dropdown.removeAttribute("open");
  });
};
  const handleCalendarChange = (event, fieldName) => {
    const { value } = event.target;

    if (!value) return;

    const [year, month, day] = value.split("-");

    const formattedDate = `${day}/${month}/${year}`;

    setNoticeForm((previous) => ({
      ...previous,
      [fieldName]: formattedDate
    }));

    setFormError("");
  };

const handleLinkCalendarChange = (event, fieldName) => {
  const { value } = event.target;

  if (!value) return;

  const [year, month, day] = value.split("-");
  const formattedDate = `${day}/${month}/${year}`;

  setLinkForm((previous) => ({
    ...previous,
    [fieldName]: formattedDate
  }));

  setLinkError("");
};



  const closeNoticeModal = () => {
    if (saving) return;

    setModalMode(null);
    setNoticeForm(getInitialNoticeForm());
    setSelectedNoticeId("");
    setFormError("");
    setFormSuccess("");
    resetLinkManager();
  };
    const handleNoticeSubmit = async (event) => {
    event.preventDefault();

    setFormError("");
    setFormSuccess("");

    const advertisementNo = noticeForm.advertisementNo.trim();

    if (!advertisementNo) {
      setFormError("Advertisement Number is required.");
      return;
    }

    const normalizedAdvertisementNo = advertisementNo.toLowerCase();

    const duplicateNotice = adminNotices.find(
      (notice) =>
        String(notice.id) !== String(selectedNoticeId) &&
        (notice.advertisementNo || "").trim().toLowerCase() ===
          normalizedAdvertisementNo
    );

    if (duplicateNotice) {
      setFormError(
        `Advertisement Number "${advertisementNo}" already exists. Please enter a unique number.`
      );
      return;
    }

    if (!noticeForm.titleEn.trim()) {
      setFormError("English title is required.");
      return;
    }

    if (!noticeForm.titleHi.trim()) {
      setFormError("Hindi title is required.");
      return;
    }

    if (!noticeForm.publicationDate) {
      setFormError("Publication start date is required.");
      return;
    }

    if (modalMode === "update" && !selectedNoticeId) {
      setFormError("Please select a notice to update.");
      return;
    }

    const startDate = parseDate(noticeForm.publicationDate);
    const endDate = noticeForm.publicationEndDate
      ? parseDate(noticeForm.publicationEndDate)
      : null;

    if (!startDate) {
      setFormError(
        "Please enter a valid publication start date in DD/MM/YYYY format."
      );
      return;
    }

    if (noticeForm.publicationEndDate && !endDate) {
      setFormError(
        "Please enter a valid publication end date in DD/MM/YYYY format."
      );
      return;
    }

    if (endDate && endDate < startDate) {
      setFormError(
        "Publication end date cannot be earlier than the start date."
      );
      return;
    }

    const payload = {
      advertisementNo: advertisementNo,
      titleEn: noticeForm.titleEn.trim(),
      titleHi: noticeForm.titleHi.trim(),

     categories: noticeForm.categories || [],

      publicationDate: toApiDate(noticeForm.publicationDate),
      publicationEndDate: toApiDate(noticeForm.publicationEndDate) || null,

      ...(modalMode === "update"
        ? { isActive: noticeForm.isActive }
        : {})
    };

    try {
      setSaving(true);

      if (modalMode === "add") {
        await addNotice(payload);
        setFormSuccess("Notice added successfully.");
      } else {
        await updateNotice(selectedNoticeId, payload);
        setFormSuccess("Notice updated successfully.");
      }

      // Reset form only after successful save.
      setSelectedNoticeId("");
      setNoticeForm(getInitialNoticeForm());

      // Refresh both public and admin notice lists.
      const [publicResult, adminResult] = await Promise.allSettled([
        getNotices(),
        getAdminNotices()
      ]);

      if (publicResult.status === "fulfilled") {
        setNotices(
          publicResult.value.map((notice) => ({
            ...notice,
            dateLabel: formatDateLabel(notice.publicationDate),
            links: (notice.links || []).map((link) => ({
              ...link,
              type: link.type?.toLowerCase()
            }))
          }))
        );
      } else {
        console.error("Public notice refresh failed:", publicResult.reason);
        setFormError(
          "Notice saved successfully, but the public notice list could not be refreshed."
        );
      }

      if (adminResult.status === "fulfilled") {
        setAdminNotices(
          adminResult.value.map((notice) => ({
            ...notice,
            dateLabel: formatDateLabel(notice.publicationDate),
            links: (notice.links || []).map((link) => ({
              ...link,
              type: link.type?.toLowerCase()
            }))
          }))
        );

        setAdminError("");
      } else {
        console.error("Admin notice refresh failed:", adminResult.reason);
        setAdminError(
          "Notice saved, but the admin notice list could not be refreshed. Please reopen the page."
        );
      }
    } catch (err) {
      console.error("Notice save error:", err);
      setFormError(err.message || "Unable to save the notice.");
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
  const handleOutsideClick = (event) => {
    const dropdown = categoryDropdownRef.current;

    if (dropdown?.open && !dropdown.contains(event.target)) {
      dropdown.removeAttribute("open");
    }
  };

  document.addEventListener("mousedown", handleOutsideClick);

  return () => {
    document.removeEventListener("mousedown", handleOutsideClick);
  };
}, []);
useEffect(() => {
  const fetchMasterCategories = async () => {
    try {
      setCategoriesLoading(true);

      const result = await getCategoryOptions();

      setMasterCategories(
        Array.isArray(result) ? result : []
      );

    } catch (err) {
      console.error("Unable to load category master:", err);
      setMasterCategories([]);

    } finally {
      setCategoriesLoading(false);
    }
  };

  fetchMasterCategories();
}, []);
useEffect(() => {
  loadAdminBanners();
}, []);
  useEffect(() => {
    const fetchNotices = async () => {
      try {
        setLoading(true);
        setError("");
        setAdminError("");

        const [publicResult, adminResult] = await Promise.allSettled([
          getNotices(),
          getAdminNotices()
        ]);

        // Public notices
        if (publicResult.status === "fulfilled") {
          setNotices(
            publicResult.value.map((notice) => ({
              ...notice,
              dateLabel: formatDateLabel(notice.publicationDate),
              links: (notice.links || []).map((link) => ({
                ...link,
                type: link.type?.toLowerCase()
              }))
            }))
          );
        } else {
          throw publicResult.reason;
        }

        // Admin notices (including inactive notices)
        if (adminResult.status === "fulfilled") {
          setAdminNotices(
            adminResult.value.map((notice) => ({
              ...notice,
              dateLabel: formatDateLabel(notice.publicationDate),
              links: (notice.links || []).map((link) => ({
                ...link,
                type: link.type?.toLowerCase()
              }))
            }))
          );
        } else {
          console.error(
            "Admin notices loading failed:",
            adminResult.reason
          );

          setAdminError(
            "Unable to load the admin notice list. Please refresh the page."
          );
        }
      } catch (err) {
        console.error("Error fetching recruitment notices:", err);
        setError(err.message || "Unable to load recruitment notices.");
      } finally {
        setLoading(false);
      }
    };

    fetchNotices();
  }, []);

  return (
    <div className="portal-shell">

      {/* NIC HEADER */}
      <header className="site-header">
        <div className="header-inner">
          <div className="brand-mark">
            <img
              src={`${process.env.PUBLIC_URL}/images/BILINGUAL _SQUARE_NIC_Logo_blue_bg-01.png`}
              alt="National Informatics Centre"
              className="nic-logo"
            />
          </div>

          <div className="brand-copy">
            <div className="brand-en">National Informatics Centre</div>
            <div className="brand-hi">राष्ट्रीय सूचना विज्ञान केंद्र</div>
            <div className="brand-sub">
              Recruitment & Career Opportunities
            </div>
          </div>

          <div className="header-right">
            <div className="government-title">
              <span className="header-tag-en">Government of India</span>
              <span className="header-tag">भारत सरकार</span>
            </div>

            <div className="emblem-container">
              <img
                src={`${process.env.PUBLIC_URL}/images/state-emblem.png`}
                alt="State Emblem of India"
                className="state-emblem"
              />
            </div>
          </div>
        </div>
      </header>

      {/* INFORMATION BANNER */}
      <div className="info-banner">
        <span className="info-banner-icon">ℹ</span>
        <span className="info-banner-text">
          Welcome to the National Informatics Centre —
          Empowering Digital India through Technology and Innovation.
        </span>
        <a
          href="https://www.nic.gov.in/"
          target="_blank"
          rel="noopener noreferrer"
          className="info-banner-link"
        >
          Read More →
        </a>
      </div>

      <main className="main-content">
                {/* ADMIN PANEL - REPLACES PORTAL INTRODUCTION */}
        <section className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <div className="eyebrow">
                <span className="eyebrow-line"></span>
                NIC · RECRUITMENT ADMINISTRATION
              </div>

              <h1>Manage Recruitment Advertisement/Notices</h1>

              <p>
                Add and update recruitment advertisements and manage their links.
              </p>
            </div>

            <div className="admin-user">
              <div className="admin-user-icon">
                <UserRound size={22} />
              </div>

              <div className="admin-user-details">
                <strong>{user.name || "Logged-in User"}</strong>
                <span>Emp Code: {user.empCode || "--"}</span>
                <span>Designation: {user.designation || "--"}</span>
              </div>

              <button
                type="button"
                className="admin-logout-button"
                onClick={onLogout}
                title="Logout"
              >
                <LogOut size={17} />
                Logout
              </button>
            </div>
          </div>

          <div className="admin-actions">
            <button
              type="button"
              className="admin-action-button add"
              onClick={openAddModal}
            >
              <PlusCircle size={19} />
              <span>Add Advertisement/Notice</span>
            </button>

            <button
              type="button"
              className="admin-action-button update"
              onClick={openUpdateModal}
            >
              <Pencil size={19} />
              <span>Update Advertisement/Notice</span>
            </button>

            {/* Delete Notice intentionally disabled. */}
          </div>
         
        </section>
        
      
        {/* INFORMATION BANNER ADMIN PANEL */}
        <section className="admin-panel banner-admin-panel">
          <div className="admin-panel-heading">
            <div>
              {/*<div className="eyebrow">
                <span className="eyebrow-line"></span>
                NIC · INFORMATION MANAGEMENT
              </div>*/}

              <h1>Manage Information Banners</h1>

              <p>
                Add and update the information messages displayed on the
                public recruitment portal.
              </p>
            </div>
          </div>

          <div className="admin-actions">
            <button
              type="button"
              className="admin-action-button add"
              onClick={openAddBannerModal}
            >
              <PlusCircle size={19} />
              <span>Add Banner</span>
            </button>

            <button
              type="button"
              className="admin-action-button update"
              onClick={openUpdateBannerModal}
            >
              <Pencil size={19} />
              <span>Update Banner</span>
            </button>
          </div>

          {/* EXISTING BANNERS */}
          <div className="banner-admin-list-section">
            <div className="banner-admin-list-heading">
              <h3>Existing Information Banners</h3>
              <span>{banners.length} banner(s)</span>
            </div>

            {bannerError && (
              <div className="notice-form-message error" role="alert">
                {bannerError}
              </div>
            )}

            {bannerSuccess && (
              <div className="notice-form-message success" role="status">
                {bannerSuccess}
              </div>
            )}

            {bannersLoading ? (
              <p className="link-manager-note">
                Loading information banners...
              </p>
            ) : banners.length === 0 ? (
              <p className="link-manager-note">
                No information banners have been added.
              </p>
            ) : (
              <div className="banner-admin-list">
                {banners.map((banner) => {
                  const today = new Date();
                  today.setHours(0, 0, 0, 0);

                  const todayIso = [
                    today.getFullYear(),
                    String(today.getMonth() + 1).padStart(2, "0"),
                    String(today.getDate()).padStart(2, "0")
                  ].join("-");

                  let dateStatus = "Scheduled";

                  if (
                    banner.publicationDate <= todayIso &&
                    banner.publicationEndDate >= todayIso
                  ) {
                    dateStatus = "Within publication period";
                  } else if (banner.publicationEndDate < todayIso) {
                    dateStatus = "Expired";
                  }

                  return (
                    <div className="banner-admin-row" key={banner.id}>
                      <div className="banner-admin-details">
                        <strong>{banner.messageEn}</strong>

                        {banner.messageHi && (
                          <span>{banner.messageHi}</span>
                        )}

                        {banner.linkUrl && (
                          <a
                            href={banner.linkUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {banner.linkUrl}
                          </a>
                        )}

                        <small>
                          {formatDateLabel(banner.publicationDate)}
                          {" to "}
                          {formatDateLabel(banner.publicationEndDate)}
                          {" · Order: "}
                          {banner.displayOrder}
                        </small>

                        <div className="banner-admin-status">
                          <span
                            className={
                              banner.isActive
                                ? "status-active"
                                : "status-inactive"
                            }
                          >
                            {banner.isActive ? "Active" : "Inactive"}
                          </span>

                          <span>{dateStatus}</span>
                        </div>
                      </div>

                      <button
                        type="button"
                        className="link-edit-button"
                        onClick={() => {
                          startEditBanner(banner);
                          setBannerModalMode("update");
                        }}
                        disabled={bannerSaving}
                      >
                        <Pencil size={14} />
                        Edit
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* ADD / UPDATE BANNER MODAL */}
        {bannerModalMode && (
          <div
            className="notice-modal-overlay"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                closeBannerModal();
              }
            }}
          >
            <section
              className="notice-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="banner-modal-title"
            >
              <div className="notice-modal-header">
                <div>
                  <h2 id="banner-modal-title">
                    {bannerModalMode === "add"
                      ? "Add Information Banner"
                      : "Update Information Banner"}
                  </h2>

                  <p>
                    {bannerModalMode === "add"
                      ? "Enter the details of the new information banner."
                      : "Select a banner and update its details."}
                  </p>
                </div>

                <button
                  type="button"
                  className="notice-modal-close"
                  onClick={closeBannerModal}
                  disabled={bannerSaving}
                  aria-label="Close"
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleBannerSubmit}>
                <div className="notice-modal-body">
                  {bannerModalMode === "update" && (
                    <div className="notice-form-group full-width">
                      <label htmlFor="banner-select">
                        Select Banner <span className="required">*</span>
                      </label>

                      <select
                        id="banner-select"
                        value={bannerEditId || ""}
                        onChange={(event) => {
                          const selected = banners.find(
                            (item) =>
                              String(item.id) === event.target.value
                          );

                          if (selected) {
                            startEditBanner(selected);
                          } else {
                            resetBannerForm();
                          }
                        }}
                        required
                      >
                        <option value="">-- Select Banner --</option>

                        {banners.map((banner) => (
                          <option key={banner.id} value={banner.id}>
                            {banner.messageEn}
                            {banner.isActive === false
                              ? " (Inactive)"
                              : ""}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="notice-form-grid">
                    <div className="notice-form-group full-width">
                      <label htmlFor="banner-message-en">
                        English Message <span className="required">*</span>
                      </label>

                      <textarea
                        id="banner-message-en"
                        name="messageEn"
                        value={bannerForm.messageEn}
                        onChange={handleBannerFormChange}
                        rows={2}
                        maxLength={1000}
                        required
                        disabled={
                          bannerModalMode === "update" && !bannerEditId
                        }
                      />
                    </div>

                    <div className="notice-form-group full-width">
                      <label htmlFor="banner-message-hi">
                        Hindi Message <span className="required">*</span>
                      </label>

                      <textarea
                        id="banner-message-hi"
                        name="messageHi"
                        value={bannerForm.messageHi}
                        onChange={handleBannerFormChange}
                        rows={2}
                        maxLength={1000}
                        required
                        disabled={
                          bannerModalMode === "update" && !bannerEditId
                        }
                      />
                    </div>

                    <div className="notice-form-group full-width">
                      <label htmlFor="banner-link">
                        Hyperlink <small>(Optional)</small>
                      </label>

                      <input
                        id="banner-link"
                        type="url"
                        name="linkUrl"
                        value={bannerForm.linkUrl}
                        onChange={handleBannerFormChange}
                        placeholder="https://example.gov.in/"
                        disabled={
                          bannerModalMode === "update" && !bannerEditId
                        }
                      />
                    </div>

                    <div className="notice-form-group">
                      <label htmlFor="banner-start-date">
                        Publication Start Date{" "}
                        <span className="required">*</span>
                      </label>

                      <div className="date-input-wrapper">
                        <input
                          id="banner-start-date"
                          type="text"
                          name="publicationDate"
                          value={bannerForm.publicationDate}
                          onChange={handleBannerFormChange}
                          placeholder="DD/MM/YYYY"
                          required
                          disabled={
                            bannerModalMode === "update" && !bannerEditId
                          }
                        />

                        <CalendarDays
                          className="date-picker-icon"
                          size={17}
                        />

                        <input
                          type="date"
                          className="date-picker-hidden"
                          value={
                            toApiDate(bannerForm.publicationDate) || ""
                          }
                          onChange={(event) => {
                            const value = event.target.value;
                            if (!value) return;

                            const [year, month, day] = value.split("-");

                            setBannerForm((previous) => ({
                              ...previous,
                              publicationDate: `${day}/${month}/${year}`
                            }));
                          }}
                          aria-label="Choose banner publication start date"
                          disabled={
                            bannerModalMode === "update" && !bannerEditId
                          }
                        />
                      </div>
                    </div>

                    <div className="notice-form-group">
                      <label htmlFor="banner-end-date">
                        Publication End Date{" "}
                        <span className="required">*</span>
                      </label>

                      <div className="date-input-wrapper">
                        <input
                          id="banner-end-date"
                          type="text"
                          name="publicationEndDate"
                          value={bannerForm.publicationEndDate}
                          onChange={handleBannerFormChange}
                          placeholder="DD/MM/YYYY"
                          required
                          disabled={
                            bannerModalMode === "update" && !bannerEditId
                          }
                        />

                        <CalendarDays
                          className="date-picker-icon"
                          size={17}
                        />

                        <input
                          type="date"
                          className="date-picker-hidden"
                          value={
                            toApiDate(bannerForm.publicationEndDate) || ""
                          }
                          min={
                            toApiDate(bannerForm.publicationDate) || undefined
                          }
                          onChange={(event) => {
                            const value = event.target.value;
                            if (!value) return;

                            const [year, month, day] = value.split("-");

                            setBannerForm((previous) => ({
                              ...previous,
                              publicationEndDate: `${day}/${month}/${year}`
                            }));
                          }}
                          aria-label="Choose banner publication end date"
                          disabled={
                            bannerModalMode === "update" && !bannerEditId
                          }
                        />
                      </div>
                    </div>

                    <div className="notice-form-group">
                      <label htmlFor="banner-display-order">
                        Display Order
                      </label>

                      <input
                        id="banner-display-order"
                        type="number"
                        name="displayOrder"
                        min="0"
                        step="1"
                        value={bannerForm.displayOrder}
                        onChange={handleBannerFormChange}
                        required
                        disabled={
                          bannerModalMode === "update" && !bannerEditId
                        }
                      />

                      <small>Lower numbers appear first.</small>
                    </div>

                    <div className="notice-form-group">
                      <label htmlFor="banner-status">Status</label>

                      <select
                        id="banner-status"
                        name="isActive"
                        value={String(bannerForm.isActive)}
                        onChange={(event) =>
                          setBannerForm((previous) => ({
                            ...previous,
                            isActive: event.target.value === "true"
                          }))
                        }
                        disabled={
                          bannerModalMode === "update" && !bannerEditId
                        }
                      >
                        <option value="true">Active</option>
                        <option value="false">Inactive</option>
                      </select>
                    </div>
                  </div>

                  {bannerError && (
                    <div
                      className="notice-form-message error"
                      role="alert"
                    >
                      {bannerError}
                    </div>
                  )}

                  {bannerSuccess && (
                    <div
                      className="notice-form-message success"
                      role="status"
                    >
                      {bannerSuccess}
                    </div>
                  )}
                </div>

                <div className="notice-modal-footer">
                  <button
                    type="button"
                    className="notice-modal-cancel"
                    onClick={closeBannerModal}
                    disabled={bannerSaving}
                  >
                    Close
                  </button>

                  <button
                    type="submit"
                    className="notice-modal-submit"
                    disabled={
                      bannerSaving ||
                      (bannerModalMode === "update" && !bannerEditId)
                    }
                  >
                    {bannerSaving
                      ? "Saving..."
                      : bannerModalMode === "add"
                        ? "Save Banner"
                        : "Update Banner"}
                  </button>
                </div>
              </form>
            </section>
          </div>
        )}

        {modalMode && (
          <div
            className="notice-modal-overlay"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                closeNoticeModal();
              }
            }}
          >
            <section
              className="notice-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="notice-modal-title"
            >
              <div className="notice-modal-header">
                <div>
                  <h2 id="notice-modal-title">
                    {modalMode === "add"
                      ? "Add Recruitment Notice"
                      : "Update Recruitment Notice"}
                  </h2>

                  <p>
                    {modalMode === "add"
                      ? "Enter the details of the new recruitment notice."
                      : "Select a notice and update its details."}
                  </p>
                </div>

                <button
                  type="button"
                  className="notice-modal-close"
                  onClick={closeNoticeModal}
                  disabled={saving || linkSaving}
                  aria-label="Close"
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleNoticeSubmit}>
                <div className="notice-modal-body">

                  {modalMode === "update" && (
                    <div className="notice-form-group full-width">
                      <label htmlFor="notice-select">
                        Select Notice <span className="required">*</span>
                      </label>

                      <select
                        id="notice-select"
                        value={selectedNoticeId}
                        onChange={(event) =>
                          handleNoticeSelection(event.target.value)
                        }
                        required
                      >
                        <option value="">-- Select Advertisement --</option>

                        {adminNotices.map((notice) => (
                          <option key={notice.id} value={notice.id}>
                            {notice.advertisementNo || "No advertisement number"}
                            {" — "}
                            {notice.titleEn}
                            {notice.isActive === false ? " (Inactive)" : ""}
                          </option>
                        ))}
                      </select>

                      {adminError && (
                        <small className="notice-form-message error">
                          {adminError}
                        </small>
                      )}
                    </div>
                  )}

                  <div className="notice-form-grid">
                    <div className="notice-form-group">
                      <label htmlFor="advertisementNo">
                        Advertisement Number
                      </label>

                      <input
                        id="advertisementNo"
                        name="advertisementNo"
                        value={noticeForm.advertisementNo}
                        onChange={handleFormChange}
                        placeholder="Enter advertisement number"
                        disabled={
                          modalMode === "update" && !selectedNoticeId
                        }
                      />
                    </div>

                    <div className="notice-form-group full-width">
                      <label htmlFor="titleEn">
                        English Title <span className="required">*</span>
                      </label>

                      <textarea
                        id="titleEn"
                        name="titleEn"
                        value={noticeForm.titleEn}
                        onChange={handleFormChange}
                        rows="2"
                        required
                        disabled={
                          modalMode === "update" && !selectedNoticeId
                        }
                      />
                    </div>

                    <div className="notice-form-group full-width">
                      <label htmlFor="titleHi">
                        Hindi Title <span className="required">*</span>
                      </label>

                      <textarea
                        id="titleHi"
                        name="titleHi"
                        value={noticeForm.titleHi}
                        onChange={handleFormChange}
                        rows="2"
                        required
                        disabled={
                          modalMode === "update" && !selectedNoticeId
                        }
                      />
                    </div>

                  <div className="notice-form-group">
  <label>Categories</label>

  <details className="category-dropdown" ref={categoryDropdownRef}>
    <summary>
      {noticeForm.categories?.length > 0
        ? `${noticeForm.categories.length} categories selected`
        : "Select categories"}
    </summary>
<div className="category-dropdown-options">
  {categoriesLoading ? (
    <div className="category-empty">
      Loading categories...
    </div>
  ) : categoryOptions.length > 0 ? (
    categoryOptions.map(category => (
      <label key={category} className="category-option">
        <input
          type="checkbox"
          checked={(noticeForm.categories || []).includes(category)}
          onChange={e =>
            handleCategoryToggle(category, e.target.checked)
          }
          disabled={modalMode === "update" && !selectedNoticeId}
        />
        <span>{category}</span>
      </label>
    ))
  ) : (
    <div className="category-empty">
      No categories available
    </div>
  )}
</div>
  </details>

  <small>Select one or more categories.</small>
</div>

                    <div className="notice-form-group">
                      <label htmlFor="isActive">
                        Status <span className="required">*</span>
                      </label>

                      <select
                        id="isActive"
                        name="isActive"
                        value={String(noticeForm.isActive)}
                        onChange={(event) =>
                          setNoticeForm((previous) => ({
                            ...previous,
                            isActive: event.target.value === "true"
                          }))
                        }
                        disabled={!selectedNoticeId}
                        required
                      >
                        <option value="true">Active</option>
                        <option value="false">Inactive</option>
                      </select>

                      <small>
                        Inactive notices will not appear on the public
                        recruitment page.
                      </small>
                    </div>

                    
<div className="notice-form-group">
  <label>
    Publication Start Date <span className="required">*</span>
  </label>

  <div className="date-input-wrapper">
  <input
    type="text"
    name="publicationDate"
    placeholder="DD/MM/YYYY"
    value={noticeForm.publicationDate}
    onChange={handleFormChange}
    required
  />

  <CalendarDays className="date-picker-icon" size={17} />

  <input
    type="date"
    className="date-picker-hidden"
    value={toApiDate(noticeForm.publicationDate) || ""}
    onChange={(event) =>
      handleCalendarChange(event, "publicationDate")
    }
    aria-label="Choose publication start date"
  />
</div>
</div>

<div className="notice-form-group">
  <label>
    Publication End Date <span className="required">*</span>
  </label>

  <div className="date-input-wrapper">
  <input
    type="text"
    name="publicationEndDate"
    placeholder="DD/MM/YYYY"
    value={noticeForm.publicationEndDate}
    onChange={handleFormChange}
    required
  />

  <CalendarDays className="date-picker-icon" size={17} />

  <input
    type="date"
    className="date-picker-hidden"
    value={toApiDate(noticeForm.publicationEndDate) || ""}
    min={toApiDate(noticeForm.publicationDate) || undefined}
    onChange={(event) =>
      handleCalendarChange(event, "publicationEndDate")
    }
    aria-label="Choose publication end date"
  />
</div>
</div>

                  </div>

                  {modalMode === "update" && selectedNoticeId && (
                    <section className="link-manager">
                      <div className="link-manager-heading">
                        <div>
                          <h3>Manage Advertisement Links</h3>
                          <p>
                            Add PDF documents or select an existing external
                            link. Existing links can be updated, but cannot be
                            deleted.
                          </p>
                        </div>

                        <button
                          type="button"
                          className="link-add-button"
                          onClick={startAddLink}
                        >
                          <PlusCircle size={16} />
                          Add Link
                        </button>
                      </div>

                      {linkSuccess && (
                        <div
                          className="notice-form-message success"
                          role="status"
                        >
                          {linkSuccess}
                        </div>
                      )}

                      {linksLoading ? (
                        <p className="link-manager-note">Loading links...</p>
                      ) : noticeLinks.length === 0 ? (
                        <p className="link-manager-note">
                          No links have been added for this advertisement.
                        </p>
                      ) : (
                        <div className="link-admin-list">
                          {noticeLinks.map((link) => (
                            <div className="link-admin-row" key={link.id}>
                              <div className="link-admin-details">
                                <strong>
                                  {link.labelEn || "Untitled link"}
                                </strong>

                                <span>{link.labelHi || ""}</span>

                                <small>
                                  {(link.linkType || link.type || "").toUpperCase()}
                                  {" · "}
                                  {link.publicationDate || ""}
                                  {" to "}
                                  {link.publicationEndDate || ""}
                                  {" · "}
                                  {link.isActive === false
                                    ? "Inactive"
                                    : "Active"}
                                </small>
                              </div>

                              <button
                                type="button"
                                className="link-edit-button"
                                onClick={() => startEditLink(link)}
                              >
                                <Pencil size={14} />
                                Edit
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                                            {linkEditorOpen && (
                        <div className="link-editor" ref={linkEditorRef}>
                          <h4>
                            {linkEditId ? "Update Link" : "Add New Link"}
                          </h4>

                          <div className="notice-form-grid">
                            <div className="notice-form-group">
                              <label>Link Type</label>

                              <select
                                value={linkForm.linkType}
                                disabled={linkEditId !== null}
                                onChange={(event) =>
                                  setLinkForm((previous) => ({
                                    ...emptyLinkForm(event.target.value),
                                    labelHi: previous.labelHi,
                                    labelEn: previous.labelEn,
                                    publicationDate: previous.publicationDate,
                                    publicationEndDate:
                                      previous.publicationEndDate,
                                    isActive: previous.isActive
                                  }))
                                }
                              >
                                <option value="pdf">PDF Document</option>
                                <option value="external">
                                  Existing External Link
                                </option>
                              </select>
                            </div>

                            <div className="notice-form-group">
                              <label>
                                English Link Title{" "}
                                <span className="required">*</span>
                              </label>

                              <input
                                name="labelEn"
                                value={linkForm.labelEn}
                                onChange={handleLinkFormChange}
                              />
                            </div>

                            <div className="notice-form-group full-width">
                              <label>
                                Hindi Link Title{" "}
                                <span className="required">*</span>
                              </label>

                              <input
                                name="labelHi"
                                value={linkForm.labelHi}
                                onChange={handleLinkFormChange}
                              />
                            </div>

                            {linkForm.linkType === "pdf" ? (
                              <div className="notice-form-group full-width">
                                <label>
                                  {linkEditId
                                    ? "Replace PDF (optional)"
                                    : "Select PDF File"}

                                  {!linkEditId && (
                                    <span className="required"> *</span>
                                  )}
                                </label>

                                <input
                                  type="file"
                                  name="file"
                                  accept="application/pdf,.pdf"
                                  onChange={handleLinkFormChange}
                                />

                                {linkEditId && (
                                  <small>
                                    Leave blank to retain the currently
                                    uploaded PDF.
                                  </small>
                                )}
                              </div>
                            ) : (
                              <div className="notice-form-group full-width">
                                <label>
                                  Select Existing External Link{" "}
                                  <span className="required">*</span>
                                </label>

                                <select
                                  name="href"
                                  value={linkForm.href}
                                  onChange={handleLinkFormChange}
                                >
                                  <option value="">
                                    -- Select External Link --
                                  </option>

                                  {externalLinkOptions.map((option) => (
  <option
    key={option.id}
    value={option.linkUrl}
  >
    {option.linkUrl}
  </option>
))}
                                </select>

                                <small>
  Select a URL maintained in the link master.
</small>
                              </div>
                            )}

                            

<div className="notice-form-group">
  <label>
    Publication Start Date <span className="required">*</span>
  </label>

  <div className="date-input-wrapper">
    <input
      type="text"
      name="publicationDate"
      placeholder="DD/MM/YYYY"
      value={linkForm.publicationDate}
      onChange={handleLinkFormChange}
      required
    />

    <CalendarDays
      className="date-picker-icon"
      size={17}
    />

    <input
      type="date"
      className="date-picker-hidden"
      value={toApiDate(linkForm.publicationDate) || ""}
      min={noticeStartDate || undefined}
      onChange={(event) =>
        handleLinkCalendarChange(event, "publicationDate")
      }
      aria-label="Choose publication start date"
    />
  </div>
</div>


<div className="notice-form-group">
  <label>
    Publication End Date <span className="required">*</span>
  </label>

  <div className="date-input-wrapper">
    <input
      type="text"
      name="publicationEndDate"
      placeholder="DD/MM/YYYY"
      value={linkForm.publicationEndDate}
      onChange={handleLinkFormChange}
      required
    />
<CalendarDays
      className="date-picker-icon"
      size={17}
    />
    <input
      type="date"
      className="date-picker-hidden"
      value={toApiDate(linkForm.publicationEndDate) || ""}
      min={toApiDate(linkForm.publicationDate) || undefined}
      max={noticeEndDate || undefined}
      onChange={(event) =>
        handleLinkCalendarChange(event, "publicationEndDate")
      }
      aria-label="Choose publication end date"
    />
  </div>
</div>


                            <div className="notice-form-group">
                              <label>Link Status</label>

                              <select
                                name="isActive"
                                value={String(linkForm.isActive)}
                                onChange={(event) =>
                                  setLinkForm((previous) => ({
                                    ...previous,
                                    isActive: event.target.value === "true"
                                  }))
                                }
                              >
                                <option value="true">Active</option>
                                <option value="false">Inactive</option>
                              </select>
                            </div>
                          </div>

                          {linkError && (
                            <div
                              className="notice-form-message error"
                              role="alert"
                            >
                              {linkError}
                            </div>
                          )}

                          {linkSuccess && (
                            <div
                              className="notice-form-message success"
                              role="status"
                            >
                              {linkSuccess}
                            </div>
                          )}

                          <div className="link-editor-actions">
                            <button
                              type="button"
                              className="notice-modal-cancel"
                              onClick={cancelLinkEdit}
                              disabled={linkSaving}
                            >
                              Close
                            </button>

                            <button
                              type="button"
                              className="notice-modal-submit"
                              onClick={handleLinkSubmit}
                              disabled={linkSaving}
                            >
                              {linkSaving
                                ? "Saving..."
                                : linkEditId
                                  ? "Update Link"
                                  : "Save Link"}
                            </button>
                          </div>
                        </div>
                      )}
                    </section>
                  )}

                  {formError && (
                    <div
                      className="notice-form-message error"
                      role="alert"
                    >
                      {formError}
                    </div>
                  )}

                  {formSuccess && (
                    <div
                      className="notice-form-message success"
                      role="status"
                    >
                      {formSuccess}
                    </div>
                  )}
                </div>

                <div className="notice-modal-footer">
                  <button
                    type="button"
                    className="notice-modal-cancel"
                    onClick={closeNoticeModal}
                    disabled={saving || linkSaving}
                  >
                    Close
                  </button>

                  <button
                    type="submit"
                    className="notice-modal-submit"
                    disabled={
                      saving ||
                      (modalMode === "update" && !selectedNoticeId)
                    }
                  >
                    {saving
                      ? "Saving..."
                      : modalMode === "add"
                        ? "Save Notice"
                        : "Update Notice"}
                  </button>
                </div>
              </form>
            </section>
          </div>
        )}

        {/* EXISTING SEARCH AND SORT */}
        <section className="toolbar" aria-label="Search and sorting">
          <label className="search-box">
            <Search size={18} />

            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search advertisement number, post or notification..."
            />
          </label>

          <button
            className="sort-button"
            onClick={() => setSortNewest((v) => !v)}
            type="button"
          >
            <ArrowUpDown size={16} />
            {sortNewest ? "Newest first" : "Older first"}
          </button>
        </section>

        <div className="list-heading">
          <div>
            <h2>
              Recruitment Updates <span>/ भर्ती सूचनाएँ</span>
            </h2>

            <p>
              {filteredRecords.length} records found / रिकॉर्ड मिले
            </p>
          </div>

          <div className="list-key">
            <div className="list-key-items">
              <span className="key-dot new"></span>
              New / नई सूचना
              <span className="key-dot"></span>
              Previous / पुरानी सूचना
            </div>

            <small className="list-key-note">
              NEW flag is displayed for 30 days from the publication date.
            </small>
          </div>
        </div>

        {/* EXISTING RECRUITMENT CARDS */}
        <section className="recruitment-list">
          {loading && (
            <div className="empty-state">
              Loading recruitment notices...
            </div>
          )}

          {!loading && error && (
            <div className="empty-state">
              {error}
            </div>
          )}

          {!loading && !error && filteredRecords.map((item) => (
            <RecruitmentCard key={item.id} item={item} />
          ))}

          {!loading && !error && filteredRecords.length === 0 && (
            <div className="empty-state">
              No matching notifications found / कोई सूचना नहीं मिली।
            </div>
          )}
        </section>

        {/* EXISTING FOOTER */}
        <footer className="page-footer">
          <section
            id="footerScrollbarWrapper"
            className="footerlogocarousel"
            aria-label="Other Important Links"
          >
            <div className="footer-carousel-heading">
              <strong>Other Important Links</strong>
              <span>महत्वपूर्ण लिंक</span>
            </div>

            <div className="footer-carousel-container">
              <button
                type="button"
                className="footer-carousel-arrow"
                onClick={() => scrollLogos(-1)}
                aria-label="Previous important sites"
              >
                <ChevronLeft size={21} />
              </button>

              <ul
                className="footer-logo-track"
                ref={logoTrackRef}
                role="group"
                aria-label="Important government websites"
              >
                {importantLinks.map((item) => (
                  <li className="footer-logo-item" key={item.name}>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${item.name}, external site that opens in a new window`}
                      title={item.name}
                    >
                      <img
                        src={item.logo}
                        alt={item.name}
                        draggable="false"
                        loading="lazy"
                      />
                    </a>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                className="footer-carousel-arrow"
                onClick={() => scrollLogos(1)}
                aria-label="Next important sites"
              >
                <ChevronRight size={21} />
              </button>
            </div>
          </section>

          <div className="footer-main">
            <div className="footer-links">
              <strong>Connect with NIC</strong>

              <div className="footer-socials">
                <a
                  href="https://x.com/NICMeity"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="NIC on X"
                  className="social-icon social-x"
                >
                  <FaXTwitter />
                </a>

                <a
                  href="https://www.facebook.com/NICIndia"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="NIC on Facebook"
                  className="social-icon social-facebook"
                >
                  <FaFacebookF />
                </a>

                <a
                  href="https://www.youtube.com/nationalinformaticscentre"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="NIC on YouTube"
                  className="social-icon social-youtube"
                >
                  <FaYoutube />
                </a>

                <a
                  href="https://www.instagram.com/nicmeity/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="NIC on Instagram"
                  className="social-icon social-instagram"
                >
                  <FaInstagram />
                </a>

                <a
                  href="https://www.linkedin.com/company/nicmeity/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="NIC on LinkedIn"
                  className="social-icon social-linkedin"
                >
                  <FaLinkedinIn />
                </a>

                <a
                  href="https://www.threads.net/@nicmeity"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="NIC on Threads"
                  className="social-icon social-threads"
                >
                  <FaThreads />
                </a>
              </div>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}

export default RecruitmentPage;
      