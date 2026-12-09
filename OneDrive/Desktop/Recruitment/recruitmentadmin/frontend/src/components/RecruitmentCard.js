import React from "react";
import { FileText, FileDown, ExternalLink, Megaphone, Bell, ClipboardList, Award } from "lucide-react";
import { isNewAdvertisement } from "../utils/recruitmentUtils";

const categoryMeta = {
  advertisement: { labelHi: "विज्ञापन", labelEn: "Advertisement", icon: Megaphone },
  application: { labelHi: "आवेदन", labelEn: "Application", icon: ClipboardList },
  notice: { labelHi: "सूचना", labelEn: "Notice", icon: Bell },
  declaration: { labelHi: "घोषणा", labelEn: "Declaration", icon: FileText },
  result: { labelHi: "परिणाम / चयन", labelEn: "Result / Selection", icon: Award }
};

function RecruitmentCard({ item }) {
  const meta = categoryMeta[item.category] || categoryMeta.notice;
  const CategoryIcon = meta.icon;

  return (
    <article className="recruitment-card">
      <div className="card-main">
        <div className="card-topline">
          <span className="advertisement-number" title={item.advertisementNo}>{item.advertisementNo}</span>

          <span className={`category-badge ${item.category}` }><CategoryIcon size={13} /> {meta.labelEn} <small>/ {meta.labelHi}</small></span>
          {isNewAdvertisement(item) && (
  <span className="new-badge">
    <span className="new-flag" aria-hidden="true">
      <span className="flag-saffron"></span>
      <span className="flag-white">
        <span className="flag-chakra">☸</span>
      </span>
      <span className="flag-green"></span>
    </span>
    <span>नई / NEW</span>
  </span>
)}
        </div>
        <h3 title={item.titleEn}>{item.titleEn}</h3>
        <p className="card-title-en" lang="hi" title={item.titleHi}>
  {item.titleHi}
</p>
        <div className="card-meta">
          <span title={item.department}>{item.department}</span>
          <span title={item.dateLabel}>{item.dateLabel}</span>
        </div>
      </div>
      <div className="card-links">
        {item.links.map((link, index) => {
          const isPdf = link.type === "pdf";
          return (
            <a className="resource-link" href={link.href} key={`${item.id}-${index}`} target="_blank" rel="noopener noreferrer"  title={`${link.labelEn}${link.labelHi ? ` / ${link.labelHi}` : ""}`}>
              <span className={`resource-icon ${isPdf ? "pdf" : "external"}`}>{isPdf ? <FileDown size={16} /> : <ExternalLink size={15} />}</span>
              <span className="resource-label">
  <span className="resource-label-main">
    <span>{link.labelEn}</span>

    {isNewAdvertisement(link) && (
  <span className="new-badge link-new-badge">
    <span className="new-flag" aria-hidden="true">
      <span className="flag-saffron"></span>
      <span className="flag-white">
        <span className="flag-chakra">☸</span>
      </span>
      <span className="flag-green"></span>
    </span>
    <span>नई / NEW</span>
  </span>
)}
  </span>

  <small lang="hi">{link.labelHi}</small>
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
