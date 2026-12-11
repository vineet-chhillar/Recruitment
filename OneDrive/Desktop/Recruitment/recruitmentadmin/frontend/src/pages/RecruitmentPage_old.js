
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
  LogOut
} from "lucide-react";

import {
  FaXTwitter,
  FaFacebookF,
  FaYoutube,
  FaInstagram,
  FaLinkedinIn,
  FaThreads
} from "react-icons/fa6";

import {getNotices,getAdminNotices,addNotice,updateNotice} from "../api";
import RecruitmentCard from "../components/RecruitmentCard";
import { getPublicationDay } from "../utils/recruitmentUtils";
import "../styles/admin.css";

function RecruitmentPage({
  user = {},
  onAddNotice,
  onUpdateNotice,
  onDeleteNotice,
  onLogout
}) {
  const [query, setQuery] = useState("");
const [sortNewest, setSortNewest] = useState(true);
const [notices, setNotices] = useState([]);
const [adminNotices, setAdminNotices] = useState([]);
const [adminError, setAdminError] = useState("");
const [loading, setLoading] = useState(true);
const [error, setError] = useState("");

const logoTrackRef = useRef(null);
const formatDateLabel = (date) => {
  if (!date) return "";

  const [year, month, day] = date.split("-").map(Number);

  return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
};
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

  return notices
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
}, [notices, query, sortNewest]);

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
    categories: "",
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
const [noticeForm, setNoticeForm] = useState(getInitialNoticeForm);
const [saving, setSaving] = useState(false);
const [formError, setFormError] = useState("");
const [formSuccess, setFormSuccess] = useState("");
const openAddModal = () => {
  setNoticeForm(getInitialNoticeForm());
  setSelectedNoticeId("");
  setFormError("");
  setFormSuccess("");
  setModalMode("add");
};

const openUpdateModal = () => {
  setNoticeForm(getInitialNoticeForm());
  setSelectedNoticeId("");
  setFormError("");
  setFormSuccess("");
  setModalMode("update");
};

const handleNoticeSelection = (id) => {
  setSelectedNoticeId(id);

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

    categories: Array.isArray(selected.categories)
      ? selected.categories.join(", ")
      : typeof selected.categories === "string"
        ? (() => {
            try {
              const parsed = JSON.parse(selected.categories);
              return Array.isArray(parsed)
                ? parsed.join(", ")
                : "";
            } catch {
              return "";
            }
          })()
        : "",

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

const closeNoticeModal = () => {
  if (saving) return;

  setModalMode(null);
 setNoticeForm(getInitialNoticeForm());
  setSelectedNoticeId("");
  setFormError("");
  setFormSuccess("");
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
  setFormError("Please enter a valid publication start date in DD/MM/YYYY format.");
  return;
}

if (noticeForm.publicationEndDate && !endDate) {
  setFormError("Please enter a valid publication end date in DD/MM/YYYY format.");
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

  categories: noticeForm.categories.trim()
    ? noticeForm.categories
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
    : [],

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
        console.error("Admin notices loading failed:", adminResult.reason);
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
              <h1>Manage Recruitment Notices</h1>
              <p>
                Add, update or delete recruitment advertisements and
                related notifications.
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
  <span>Add Notice</span>
</button>

<button
  type="button"
  className="admin-action-button update"
  onClick={openUpdateModal}
>
  <Pencil size={19} />
  <span>Update Notice</span>
</button>

            {/*<button
              type="button"
              className="admin-action-button delete"
              onClick={() => handleAction(onDeleteNotice, "Delete notice")}
            >
              <Trash2 size={19} />
              <span>Delete Notice</span>
            </button>*/}
          </div>

        </section>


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
            {modalMode === "add" ? "Add Recruitment Notice" : "Update Recruitment Notice"}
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
          disabled={saving}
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
                disabled={modalMode === "update" && !selectedNoticeId}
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
                disabled={modalMode === "update" && !selectedNoticeId}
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
                disabled={modalMode === "update" && !selectedNoticeId}
              />
            </div>

            

            <div className="notice-form-group">
              <label htmlFor="categories">Categories</label>
              <input
                id="categories"
                name="categories"
                value={noticeForm.categories}
                onChange={handleFormChange}
                placeholder="Comma-separated values"
                disabled={modalMode === "update" && !selectedNoticeId}
              />
              <small>Enter multiple categories separated by commas.</small>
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
      Inactive notices will not appear on the public recruitment page.
    </small>
  </div>

            <div className="notice-form-group">
  <label htmlFor="publicationDate">
    Publication Start Date <span className="required">*</span>
  </label>

  <div className="date-input-wrapper">
    <input
      type="text"
      placeholder="DD/MM/YYYY"
      id="publicationDate"
      name="publicationDate"
      value={noticeForm.publicationDate}
      onChange={handleFormChange}
      required
      disabled={modalMode === "update" && !selectedNoticeId}
    />

    <input
      type="date"
      className="date-picker-hidden"
      value={toApiDate(noticeForm.publicationDate) || ""}
      onChange={(event) =>
    handleCalendarChange(event, "publicationDate")
  }
      aria-label="Choose publication start date"
      disabled={modalMode === "update" && !selectedNoticeId}
    />
  </div>
</div>

            <div className="notice-form-group">
  <label htmlFor="publicationEndDate">
    Publication End Date
  </label>

  <div className="date-input-wrapper">
    <input
      type="text"
      placeholder="DD/MM/YYYY"
      id="publicationEndDate"
      name="publicationEndDate"
      value={noticeForm.publicationEndDate}
      onChange={handleFormChange}
      disabled={modalMode === "update" && !selectedNoticeId}
    />

    <input
      type="date"
      className="date-picker-hidden"
      value={toApiDate(noticeForm.publicationEndDate) || ""}
      min={toApiDate(noticeForm.publicationDate) || undefined}
       onChange={(event) =>
    handleCalendarChange(event, "publicationEndDate")
  }
      aria-label="Choose publication end date"
      disabled={modalMode === "update" && !selectedNoticeId}
    />
  </div>

  <small>Leave blank if there is no end date.</small>
</div>

          </div>

         {formError && (
  <div className="notice-form-message error" role="alert">
    {formError}
  </div>
)}

{formSuccess && (
  <div className="notice-form-message success" role="status">
    {formSuccess}
  </div>
)}

        </div>

        <div className="notice-modal-footer">
          <button
            type="button"
            className="notice-modal-cancel"
            onClick={closeNoticeModal}
            disabled={saving}
          >
            Cancel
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
            <p>{filteredRecords.length} records found / रिकॉर्ड मिले</p>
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
                <a href="https://x.com/NICMeity" target="_blank" rel="noopener noreferrer" aria-label="NIC on X" className="social-icon social-x">
                  <FaXTwitter />
                </a>
                <a href="https://www.facebook.com/NICIndia" target="_blank" rel="noopener noreferrer" aria-label="NIC on Facebook" className="social-icon social-facebook">
                  <FaFacebookF />
                </a>
                <a href="https://www.youtube.com/nationalinformaticscentre" target="_blank" rel="noopener noreferrer" aria-label="NIC on YouTube" className="social-icon social-youtube">
                  <FaYoutube />
                </a>
                <a href="https://www.instagram.com/nicmeity/" target="_blank" rel="noopener noreferrer" aria-label="NIC on Instagram" className="social-icon social-instagram">
                  <FaInstagram />
                </a>
                <a href="https://www.linkedin.com/company/nicmeity/" target="_blank" rel="noopener noreferrer" aria-label="NIC on LinkedIn" className="social-icon social-linkedin">
                  <FaLinkedinIn />
                </a>
                <a href="https://www.threads.net/@nicmeity" target="_blank" rel="noopener noreferrer" aria-label="NIC on Threads" className="social-icon social-threads">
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
