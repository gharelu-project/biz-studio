const types = {
  jpg: ['image/jpeg', 'image'], jpeg: ['image/jpeg', 'image'], png: ['image/png', 'image'], webp: ['image/webp', 'image'],
  pdf: ['application/pdf', 'document'], txt: ['text/plain', 'document'], doc: ['application/msword', 'document'],
  docx: ['application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'document'],
  xls: ['application/vnd.ms-excel', 'document'], xlsx: ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'document'],
  ppt: ['application/vnd.ms-powerpoint', 'document'], pptx: ['application/vnd.openxmlformats-officedocument.presentationml.presentation', 'document'],
  aac: ['audio/aac', 'audio'], amr: ['audio/amr', 'audio'], mp3: ['audio/mpeg', 'audio'], m4a: ['audio/mp4', 'audio'],
  mp4: ['video/mp4', 'video'], '3gp': ['video/3gpp', 'video'],
};
export const attachmentAccept = Object.keys(types).map(extension => `.${extension}`).join(',');
export function attachmentInfo(file) {
  const extension = file.name.split('.').pop().toLowerCase();
  const type = types[extension];
  if (!type) throw new Error('Choose a supported image, document, audio or video file.');
  const limit = type[1] === 'image' ? 5_000_000 : 16_000_000;
  if (!file.size || file.size > limit) throw new Error(type[1] === 'image' ? 'Images must be under 5 MB.' : 'Files must be under 16 MB.');
  return { mime: type[0], kind: type[1] };
}
