
import React, { useMemo, useState, useRef } from "react";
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

import recruitmentData from "../data/recruitmentData";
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
  const logoTrackRef = useRef(null);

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

    return recruitmentData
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
  }, [query, sortNewest]);

  const handleAction = (callback, actionName) => {
    if (callback) {
      callback();
    } else {
      alert(`${actionName} functionality will be connected to the backend.`);
    }
  };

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
              onClick={() => handleAction(onAddNotice, "Add notice")}
            >
              <PlusCircle size={19} />
              <span>Add Notice</span>
            </button>

            <button
              type="button"
              className="admin-action-button update"
              onClick={() => handleAction(onUpdateNotice, "Update notice")}
            >
              <Pencil size={19} />
              <span>Update Notice</span>
            </button>

            <button
              type="button"
              className="admin-action-button delete"
              onClick={() => handleAction(onDeleteNotice, "Delete notice")}
            >
              <Trash2 size={19} />
              <span>Delete Notice</span>
            </button>
          </div>

        </section>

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
          {filteredRecords.map((item) => (
            <RecruitmentCard key={item.id} item={item} />
          ))}

          {filteredRecords.length === 0 && (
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
