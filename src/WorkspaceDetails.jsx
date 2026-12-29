import React, { useEffect, useRef } from 'react';

export function WorkspaceDetails({ space, onClose }) {
  const dialog = useRef(null);
  useEffect(() => { dialog.current?.showModal(); }, []);
  return <dialog className="edit-dialog workspace-details" ref={dialog} onCancel={event => { event.preventDefault(); onClose(); }}>
    <div className="dialog-heading"><div><p className="dialog-eyebrow">YOUR WORKSPACE</p><h2>{space.name}</h2></div><button className="icon-button" aria-label="Close workspace details" onClick={onClose}>×</button></div>
    <dl className="profile-details"><div><dt>Workspace ID</dt><dd>{space.id}</dd></div><div><dt>Your role</dt><dd>{space.roles?.join(', ') || 'Not available'}</dd></div><div><dt>Time zone</dt><dd>{space.timezone || 'Not available'}</dd></div><div><dt>Message limit</dt><dd>Not available yet</dd></div><div><dt>Message usage</dt><dd>Not available yet</dd></div></dl>
  </dialog>;
}
