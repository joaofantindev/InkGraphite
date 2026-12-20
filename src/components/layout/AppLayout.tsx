import { useCallback, useEffect, useRef, useState } from 'react';
import { PanelLeftOpen } from 'lucide-react';
import { useTheme } from '../../lib/theme';
import './layout.css';

interface Props {
  sidebar: React.ReactNode;
  list: React.ReactNode;
  editor: React.ReactNode;
}

const MIN_SIDEBAR = 200;
const MIN_LIST = 260;
const MIN_EDITOR = 360;

export function AppLayout({ sidebar, list, editor }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [sidebarWidth, setSidebarWidth] = useState(250);
  const [listWidth, setListWidth] = useState(320);
  const dragRef = useRef<{ kind: 'sidebar' | 'list'; startX: number; startSidebar: number; startList: number } | null>(null);
  const { sidebarOpen, setSidebarOpen, wallpaperEnabled, glass } = useTheme();

  const onMouseDown = useCallback((kind: 'sidebar' | 'list', e: React.MouseEvent) => {
    e.preventDefault();
    dragRef.current = { kind, startX: e.clientX, startSidebar: sidebarWidth, startList: listWidth };
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  }, [sidebarWidth, listWidth]);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const drag = dragRef.current;
      if (!drag || !containerRef.current) return;
      const total = containerRef.current.getBoundingClientRect().width;
      const dx = e.clientX - drag.startX;
      if (drag.kind === 'sidebar') {
        const next = Math.min(Math.max(MIN_SIDEBAR, drag.startSidebar + dx), total - drag.startList - MIN_EDITOR - 8);
        setSidebarWidth(next);
      } else {
        const next = Math.min(Math.max(MIN_LIST, drag.startList + dx), total - (sidebarOpen ? drag.startSidebar : 0) - MIN_EDITOR - 8);
        setListWidth(next);
      }
    };
    const onUp = () => {
      if (dragRef.current) {
        dragRef.current = null;
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
      }
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, [sidebarOpen]);

  const showWallpaper = wallpaperEnabled && !glass;

  return (
    <div className={`app-shell ${showWallpaper ? 'has-wallpaper' : ''}`} ref={containerRef}>
      {showWallpaper && <div className="app-wallpaper" aria-hidden="true" />}
      {sidebarOpen ? (
        <>
          <div className="pane pane-sidebar" style={{ width: sidebarWidth, minWidth: sidebarWidth }}>
            {sidebar}
          </div>
          <div className="pane-resizer" onMouseDown={(e) => onMouseDown('sidebar', e)} role="separator" aria-orientation="vertical" aria-label="Resize sidebar" />
        </>
      ) : (
        <button className="sidebar-reopen" onClick={() => setSidebarOpen(true)} title="Open sidebar">
          <PanelLeftOpen size={16} />
        </button>
      )}
      <div className="pane pane-list" style={{ width: listWidth, minWidth: listWidth }}>
        {list}
      </div>
      <div className="pane-resizer" onMouseDown={(e) => onMouseDown('list', e)} role="separator" aria-orientation="vertical" aria-label="Resize note list" />
      <div className="pane pane-editor">
        {editor}
      </div>
    </div>
  );
}
