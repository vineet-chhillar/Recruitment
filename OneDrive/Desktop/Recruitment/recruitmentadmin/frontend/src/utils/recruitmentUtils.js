// Convert YYYY-MM-DD into a comparable day number.
// Using UTC date components avoids timezone and daylight-saving issues.
export const getPublicationDay = (value) => {
  if (!value || typeof value !== "string") return null;

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;

  const [, year, month, day] = match;
  const date = new Date(Date.UTC(+year, +month - 1, +day));

  // Reject invalid dates such as 2026-02-31.
  if (
    date.getUTCFullYear() !== +year ||
    date.getUTCMonth() !== +month - 1 ||
    date.getUTCDate() !== +day
  ) {
    return null;
  }

  return Math.floor(date.getTime() / 86400000);
};

export const isNewAdvertisement = (item) => {
  const publishedDay = getPublicationDay(item.publicationDate);
  if (publishedDay === null) return false;

  const today = new Date();

  const todayDay = Math.floor(
    Date.UTC(
      today.getFullYear(),
      today.getMonth(),
      today.getDate()
    ) / 86400000
  );

  const daysElapsed = todayDay - publishedDay;

  return daysElapsed >= 0 && daysElapsed < 30;
};