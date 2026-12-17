
import React from "react";
import {
  FileDown,
  ExternalLink,
  CalendarDays
} from "lucide-react";

import { isNewAdvertisement } from "../utils/recruitmentUtils";

// Normalize categories received from the API
const getCategories = (categories) => {
  if (!categories) return [];

  if (typeof categories === "string") {
    try {
      categories = JSON.parse(categories);
    } catch {
      categories = [categories];
    }
  }

  if (!Array.isArray(categories)) return [];

  return [...new Set(
    categories
      .map(category => String(category).trim())
      .filter(Boolean)
  )];
};

// Format API date (yyyy-MM-dd) without timezone issues
const formatDate = (date) => {
  if (!date) return "Not specified";

  const [year, month, day] = date.split("-").map(Number);

  return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
};

function getLinkHref(href) {
  if (!href) return "#";

  // External URLs
  if (/^https?:\/\//i.test(href)) {
    return href;
  }

  // Root-relative URLs, e.g. /documents/file.pdf
  if (href.startsWith("/")) {
    return href;
  }

  // Other relative paths
  return `/${href}`;
}


function PublicationDates({ startDate, endDate }) {
  return (
    <div className="publication-dates">
      <span>
        <CalendarDays size={13} />
        <strong>From:</strong> {formatDate(startDate)}
      </span>

      <span>
        <CalendarDays size={13} />
        <strong>To:</strong> {endDate ? formatDate(endDate) : "No end date"}
      </span>
    </div>
  );
}

function NewBadge({ link = false }) {
  return (
    <span className={`new-badge ${link ? "link-new-badge" : ""}`}>
      <span className="new-flag" aria-hidden="true">
        <span className="flag-saffron"></span>
        <span className="flag-white">
          <span className="flag-chakra">☸</span>
        </span>
        <span className="flag-green"></span>
      </span>
      <span>नई / NEW</span>
    </span>
  );
}

function RecruitmentCard({ item }) {
  const categories = getCategories(item.categories);

  return (
    <article className="recruitment-card">
      <div className="card-main">

        <div className="card-topline">
          <span
            className="advertisement-number"
            title={item.advertisementNo}
          >
            {item.advertisementNo}
          </span>

          <div className="category-badges">
            {categories.map((category, index) => (
              <span
                key={`${category}-${index}`}
                className="category-badge"
              >
                {category}
              </span>
            ))}
          </div>

          {isNewAdvertisement(item) && <NewBadge />}
        </div>

        <h3 title={item.titleEn}>{item.titleEn}</h3>

        <p className="card-title-en" lang="hi" title={item.titleHi}>
          {item.titleHi}
        </p>

        <PublicationDates
          startDate={item.publicationDate}
          endDate={item.publicationEndDate}
        />

      </div>

      <div className="card-links">
        {(item.links || []).map((link, index) => {
          const isPdf = link.type?.toLowerCase() === "pdf";

          return (
            <a
              className="resource-link"
              href={getLinkHref(link.href)}
              key={`${item.id}-${link.id || index}`}
              target="_blank"
              rel="noopener noreferrer"
              title={`${link.labelEn}${link.labelHi ? ` / ${link.labelHi}` : ""}`}
            >
              <span className={`resource-icon ${isPdf ? "pdf" : "external"}`}>
                {isPdf ? <FileDown size={16} /> : <ExternalLink size={15} />}
              </span>

              <span className="resource-label">
                <span className="resource-label-main">
                  <span>{link.labelEn}</span>

                  {isNewAdvertisement(link) && <NewBadge link />}
                </span>

                <small lang="hi">{link.labelHi}</small>

                <PublicationDates
                  startDate={link.publicationDate}
                  endDate={link.publicationEndDate}
                />
              </span>

              <ExternalLink className="resource-arrow" size={14} />
            </a>
          );
        })}
      </div>
    </article>
  );
}

export default RecruitmentCard;
