/** Keep the same month in every time zone and leave custom album names intact. */
export function formatGalleryDate(folderName: string) {
  if (!/^\d{4}(?:-\d{2}){0,2}$/.test(folderName)) return folderName;
  const date = new Date(folderName);
  if (isNaN(date.getTime())) return folderName;

  return date.toLocaleDateString('en-US', {
    month: folderName.length > 4 ? 'short' : undefined,
    day: folderName.length > 7 ? 'numeric' : undefined,
    timeZone: 'UTC',
    year: 'numeric'
  });
}
