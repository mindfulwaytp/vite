import DOMPurify from 'dompurify';

// Provider bios (bioBody) come in two shapes:
//   - plain text, paragraphs separated by a blank line: every bio written before
//     the rich text editor, and any still pasted in by the import script;
//   - HTML from the admin page's rich text editor.
// Everything that shows a bio goes through here, so both look the same and
// nothing has to be migrated.

// How a bio looks on the profile page; the admin editor uses it too, so it previews exactly.
export const BIO_CLASSES =
  'space-y-4 text-lg text-gray-700 leading-relaxed [&_a]:text-sky-700 [&_a]:underline [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:my-1 [&_strong]:font-semibold';
// How a job description looks on its page (and in its editor).
export const JOB_CLASSES = `${BIO_CLASSES} md:text-xl [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-sky-700 [&_h2]:!mt-8 [&_h2]:!mb-2`;

export const BIO_TAGS = ['p', 'br', 'strong', 'em', 'u', 'a', 'ul', 'ol', 'li'];
// Job descriptions also have section headings ("Benefits", "Salary Range").
export const JOB_TAGS = [...BIO_TAGS, 'h2'];

export function isHtmlBio(text) {
  return /^\s*<(p|ul|ol|h2)[\s>]/i.test(text || '');
}

function escapeHtml(text) {
  return text.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

function plainToHtml(text) {
  return text
    .split(/\n\s*\n/)
    .map((para) => para.trim())
    .filter(Boolean)
    .map((para) => `<p>${escapeHtml(para).replace(/\n/g, '<br>')}</p>`)
    .join('');
}

// Bios are written by admins, but they are still rendered as HTML on a public
// page, so only formatting survives: no scripts, styles, images or event handlers.
function sanitizeBio(html, tags = BIO_TAGS) {
  const clean = DOMPurify.sanitize(html, {
    ALLOWED_TAGS: tags,
    ALLOWED_ATTR: ['href'],
  });
  return (
    clean
      // Links in a bio leave the site; open them in a new tab, safely.
      .replace(/<a href=/g, '<a target="_blank" rel="noopener noreferrer" href=')
      // Empty paragraphs, from pressing Enter twice out of habit or the one the
      // editor keeps after a list, would show as extra gaps.
      .replace(/<p>(\s|&nbsp;|<br>)*<\/p>/g, '')
  );
}

/** Safe HTML for a bio in either shape. Pass JOB_TAGS for a job description. */
export function bioToHtml(text, tags = BIO_TAGS) {
  if (!text) return '';
  return isHtmlBio(text) ? sanitizeBio(text, tags) : plainToHtml(text);
}

/** The bio's words without markup, e.g. for a meta description. */
export function bioToPlainText(text, tags = BIO_TAGS) {
  if (!text) return '';
  if (!isHtmlBio(text)) return text.replace(/\s+/g, ' ').trim();
  const doc = new DOMParser().parseFromString(sanitizeBio(text.replace(/<\/(p|li|h2)>/g, '</$1> '), tags), 'text/html');
  return (doc.body.textContent || '').replace(/\s+/g, ' ').trim();
}
