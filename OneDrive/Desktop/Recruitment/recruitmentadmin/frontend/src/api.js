{/*const API_BASE_URL = (
  process.env.REACT_APP_API_BASE_URL ||
  process.env.PUBLIC_URL ||
  "/recruitmentadmin"
).replace(/\/$/, "");*/}

const isDevelopment = process.env.NODE_ENV === "development";

const isDeployment =
  process.env.REACT_APP_ENV === "deployment";

const baseURL = isDevelopment
  ? (process.env.REACT_APP_API_BASE_URL || "http://localhost:8080")
  : (process.env.REACT_APP_API_BASE_URL || "").replace(/\/+$/, "");

const API_BASE_URL = isDeployment
  ? (/\/recruitmentadmin$/i.test(baseURL)
      ? baseURL
      : `${baseURL}/recruitmentadmin`)
  : baseURL;

async function handleResponse(response, defaultMessage) {
  if (response.status === 401) {
    throw new Error("Your session has expired. Please log in again.");
  }

  if (!response.ok) {
    let message = defaultMessage;

    try {
      const body = await response.json();
      message = body.message || body.error || message;
    } catch {
      // Keep the default message if the response is not JSON.
    }

    throw new Error(message);
  }

  if (response.status === 204) return null;
  return response.json();
}

export async function getNotices() {
  const response = await fetch(`${API_BASE_URL}/api/notices`, {
    method: "GET",
    credentials: "include",
    headers: {
      Accept: "application/json"
    }
  });

  return handleResponse(
    response,
    `Unable to fetch recruitment notices. Server returned ${response.status}.`
  );
}

export async function getAdminNotices() {
  const response = await fetch(`${API_BASE_URL}/api/notices/admin`, {
    method: "GET",
    credentials: "include",
    headers: {
      Accept: "application/json"
    }
  });

  return handleResponse(
    response,
    `Unable to fetch admin notices. Server returned ${response.status}.`
  );
}
// Fetch categories from category master table.
export async function getCategoryOptions() {
  const response = await fetch(
    `${API_BASE_URL}/api/notices/master/categories`,
    {
      method: "GET",
      credentials: "include",
      headers: {
        Accept: "application/json"
      }
    }
  );

  return handleResponse(
    response,
    "Unable to fetch recruitment categories."
  );
}
export async function addNotice(payload) {
  const response = await fetch(`${API_BASE_URL}/api/notices`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json"
    },
    body: JSON.stringify(payload)
  });

  return handleResponse(response, "Unable to add the notice.");
}

export async function updateNotice(id, payload) {
  const response = await fetch(`${API_BASE_URL}/api/notices/${id}`, {
    method: "PUT",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json"
    },
    body: JSON.stringify(payload)
  });

  return handleResponse(response, "Unable to update the notice.");
}

// Fetch all links for a notice, including inactive and expired links.
export async function getAdminLinks(noticeId) {
  const response = await fetch(
    `${API_BASE_URL}/api/notices/${noticeId}/links/admin`,
    {
      method: "GET",
      credentials: "include",
      headers: {
        Accept: "application/json"
      }
    }
  );

  return handleResponse(
    response,
    "Unable to fetch notice links."
  );
}

// Fetch all existing external links for the dropdown.
// Includes inactive and expired links.
// Fetch links from link master table.
export async function getExternalLinkOptions() {
  const response = await fetch(
    `${API_BASE_URL}/api/notices/master/links`,
    {
      method: "GET",
      credentials: "include",
      headers: {
        Accept: "application/json"
      }
    }
  );

  return handleResponse(
    response,
    "Unable to fetch link master options."
  );
}

// Prepare multipart form data for adding or updating a link.
function createLinkFormData(linkData) {
  const formData = new FormData();

  formData.append("labelHi", linkData.labelHi);
  formData.append("labelEn", linkData.labelEn);
  formData.append("publicationDate", linkData.publicationDate);
  formData.append("publicationEndDate", linkData.publicationEndDate);
  formData.append("isActive", String(linkData.isActive));

  if (linkData.linkType) {
    formData.append("linkType", linkData.linkType);
  }

  if (linkData.href) {
    formData.append("href", linkData.href);
  }

  if (linkData.file) {
    formData.append("file", linkData.file);
  }

  return formData;
}

// Add a new PDF or external link.
export async function addLink(noticeId, linkData) {
  const response = await fetch(
    `${API_BASE_URL}/api/notices/${noticeId}/links`,
    {
      method: "POST",
      credentials: "include",
      headers: {
        Accept: "application/json"
      },
      body: createLinkFormData(linkData)
    }
  );

  return handleResponse(
    response,
    "Unable to add the link."
  );
}

// Update an existing link.
// noticeId and linkType are deliberately not sent.
export async function updateLink(linkId, linkData) {
  const response = await fetch(
    `${API_BASE_URL}/api/links/${linkId}`,
    {
      method: "PUT",
      credentials: "include",
      headers: {
        Accept: "application/json"
      },
      body: createLinkFormData(linkData)
    }
  );

  return handleResponse(
    response,
    "Unable to update the link."
  );
}

// ==========================================
// INFORMATION BANNER APIs
// ==========================================

// Fetch currently valid banners for public recruitment page.
export async function getPublicBanners() {
  const response = await fetch(
    `${API_BASE_URL}/api/banners`,
    {
      method: "GET",
      credentials: "include",
      headers: {
        Accept: "application/json"
      }
    }
  );

  return handleResponse(
    response,
    "Unable to fetch information banners."
  );
}

// Fetch all banners for admin page.
// Includes inactive and expired banners.
export async function getAdminBanners() {
  const response = await fetch(
    `${API_BASE_URL}/api/banners/admin`,
    {
      method: "GET",
      credentials: "include",
      headers: {
        Accept: "application/json"
      }
    }
  );

  return handleResponse(
    response,
    "Unable to fetch admin banners."
  );
}

// Add a new information banner.
export async function addBanner(payload) {
  const response = await fetch(
    `${API_BASE_URL}/api/banners`,
    {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify(payload)
    }
  );

  return handleResponse(
    response,
    "Unable to add the information banner."
  );
}

// Update an existing information banner.
export async function updateBanner(id, payload) {
  const response = await fetch(
    `${API_BASE_URL}/api/banners/${id}`,
    {
      method: "PUT",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify(payload)
    }
  );

  return handleResponse(
    response,
    "Unable to update the information banner."
  );
}

{/*export async function getAdminBanners() {
  const response = await fetch(`${API_BASE_URL}/api/banners/admin`, {
    method: "GET",
    credentials: "include",
    headers: {
      Accept: "application/json"
    }
  });

  return handleResponse(response, "Unable to fetch information banners.");
}*/}

{/*export async function addBanner(payload) {
  const response = await fetch(`${API_BASE_URL}/api/banners`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json"
    },
    body: JSON.stringify(payload)
  });

  return handleResponse(response, "Unable to add information banner.");
}*/}

{/*export async function updateBanner(id, payload) {
  const response = await fetch(`${API_BASE_URL}/api/banners/${id}`, {
    method: "PUT",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json"
    },
    body: JSON.stringify(payload)
  });

  return handleResponse(response, "Unable to update information banner.");
}*/}