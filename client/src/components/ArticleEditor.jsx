import { useMemo, useRef, useCallback } from 'react';
import ReactQuill, { Quill } from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import * as api from '../services/api';

const BlockEmbed = Quill.import('blots/block/embed');

class MediaFigure extends BlockEmbed {
  static create(value = {}) {
    const node = super.create();
    node.setAttribute('contenteditable', 'false');

    if (value.kind === 'video') {
      if (value.embed === 'iframe') {
        const iframe = document.createElement('iframe');
        iframe.setAttribute('src', value.src);
        iframe.setAttribute('frameborder', '0');
        iframe.setAttribute('allowfullscreen', 'true');
        iframe.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture');
        iframe.className = 'article-media-video';
        node.appendChild(iframe);
      } else {
        const video = document.createElement('video');
        video.setAttribute('src', value.src);
        video.setAttribute('controls', 'true');
        video.setAttribute('playsinline', 'true');
        video.className = 'article-media-video';
        node.appendChild(video);
      }
    } else {
      const img = document.createElement('img');
      img.setAttribute('src', value.src);
      img.setAttribute('alt', value.caption || '');
      img.className = 'article-media-img';
      node.appendChild(img);
    }

    if (value.caption) {
      const cap = document.createElement('figcaption');
      cap.innerText = value.caption;
      node.appendChild(cap);
    }

    return node;
  }

  static value(node) {
    const iframe = node.querySelector('iframe');
    const video = node.querySelector('video');
    const img = node.querySelector('img');
    const cap = node.querySelector('figcaption');
    const caption = cap ? cap.innerText : '';

    if (iframe) {
      return { kind: 'video', embed: 'iframe', src: iframe.getAttribute('src'), caption };
    }
    if (video) {
      return { kind: 'video', embed: 'file', src: video.getAttribute('src'), caption };
    }
    return { kind: 'image', src: img?.getAttribute('src') || '', caption };
  }
}

MediaFigure.blotName = 'mediaFigure';
MediaFigure.tagName = 'FIGURE';
MediaFigure.className = 'article-media';

Quill.register(MediaFigure, true);

function toYouTubeEmbed(url) {
  if (!url) return null;
  try {
    const u = new URL(url.trim());
    if (u.hostname.includes('youtu.be')) {
      const id = u.pathname.replace('/', '');
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (u.hostname.includes('youtube.com')) {
      const id = u.searchParams.get('v');
      if (id) return `https://www.youtube.com/embed/${id}`;
      const parts = u.pathname.split('/');
      const embedIdx = parts.indexOf('embed');
      if (embedIdx >= 0 && parts[embedIdx + 1]) {
        return `https://www.youtube.com/embed/${parts[embedIdx + 1]}`;
      }
    }
  } catch {
    return null;
  }
  return null;
}

function askCaption(label = 'Mô tả ảnh / chú thích (để trống nếu không cần):') {
  const value = window.prompt(label, '');
  return value === null ? null : value.trim();
}

export default function ArticleEditor({ value, onChange }) {
  const quillRef = useRef(null);
  const imageInputRef = useRef(null);
  const videoInputRef = useRef(null);

  const insertMedia = useCallback((payload) => {
    const editor = quillRef.current?.getEditor?.();
    if (!editor) return;
    const range = editor.getSelection(true);
    const index = range ? range.index : editor.getLength();
    editor.insertEmbed(index, 'mediaFigure', payload, 'user');
    editor.insertText(index + 1, '\n', 'user');
    editor.setSelection(index + 2, 0, 'silent');
  }, []);

  const handleImageUpload = useCallback(async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const caption = askCaption();
    if (caption === null) return;
    try {
      const res = await api.uploadImage(file);
      const src = res.url || res.path;
      if (!src) throw new Error('Upload thất bại');
      insertMedia({ kind: 'image', src, caption });
    } catch (err) {
      console.error(err);
      window.alert('Không thể tải ảnh lên. Vui lòng thử lại.');
    }
  }, [insertMedia]);

  const handleVideoUpload = useCallback(async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const caption = askCaption('Mô tả video (để trống nếu không cần):');
    if (caption === null) return;
    try {
      const res = await api.uploadImage(file);
      const src = res.url || res.path;
      if (!src) throw new Error('Upload thất bại');
      insertMedia({ kind: 'video', embed: 'file', src, caption });
    } catch (err) {
      console.error(err);
      window.alert('Không thể tải video lên. Vui lòng thử lại.');
    }
  }, [insertMedia]);

  const modules = useMemo(() => ({
    toolbar: {
      container: [
        [{ header: [1, 2, 3, false] }],
        ['bold', 'italic', 'underline', 'strike'],
        [{ list: 'ordered' }, { list: 'bullet' }],
        ['blockquote', 'link'],
        ['image', 'video'],
        ['clean'],
      ],
      handlers: {
        image() {
          imageInputRef.current?.click();
        },
        video() {
          const choice = window.prompt(
            'Chèn video:\n1 — dán link YouTube\n2 — để trống rồi nhấn OK để upload file từ máy',
            ''
          );
          if (choice === null) return;
          const trimmed = choice.trim();
          if (!trimmed) {
            videoInputRef.current?.click();
            return;
          }
          const embed = toYouTubeEmbed(trimmed);
          if (!embed) {
            window.alert('Link YouTube không hợp lệ.');
            return;
          }
          const caption = askCaption('Mô tả video (để trống nếu không cần):');
          if (caption === null) return;
          insertMedia({ kind: 'video', embed: 'iframe', src: embed, caption });
        },
      },
    },
  }), [insertMedia]);

  const formats = useMemo(
    () => [
      'header',
      'bold',
      'italic',
      'underline',
      'strike',
      'list',
      'blockquote',
      'link',
      'image',
      'video',
      'mediaFigure',
    ],
    []
  );

  return (
    <div className="article-editor">
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={handleImageUpload}
      />
      <input
        ref={videoInputRef}
        type="file"
        accept="video/mp4,video/webm,video/ogg,.mp4,.webm,.ogg"
        style={{ display: 'none' }}
        onChange={handleVideoUpload}
      />
      <ReactQuill
        ref={quillRef}
        theme="snow"
        value={value || ''}
        onChange={onChange}
        modules={modules}
        formats={formats}
        style={{ backgroundColor: '#fff', borderRadius: 8 }}
      />
      <p style={{ margin: '8px 0 0', fontSize: 12, color: 'var(--text-muted)' }}>
        Nút ảnh: upload + mô tả ảnh. Nút video: link YouTube hoặc upload file (mp4/webm).
      </p>
      <style>{`
        .article-editor .ql-editor {
          min-height: 280px;
        }
        .article-editor .ql-editor .article-media {
          display: block;
          margin: 16px auto;
          text-align: center;
          max-width: 100%;
        }
        .article-editor .ql-editor .article-media-img,
        .article-editor .ql-editor .article-media-video {
          max-width: 100%;
          width: 100%;
          height: auto;
          border-radius: 8px;
          display: block;
        }
        .article-editor .ql-editor .article-media-video {
          aspect-ratio: 16 / 9;
          background: #000;
        }
        .article-editor .ql-editor .article-media figcaption {
          margin-top: 8px;
          font-size: 13px;
          color: #777;
          font-style: italic;
        }
      `}</style>
    </div>
  );
}
