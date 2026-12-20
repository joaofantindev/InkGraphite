import { useCallback, useEffect, useState } from 'react';
import { invoke } from '@tauri-apps/api/core';

const RELEASES_API = 'https://api.github.com/repos/joaofantindev/InkGraphite/releases/latest';
const CURRENT_VERSION = '0.1.0';

export interface UpdateInfo {
  available: boolean;
  version: string | null;
  downloadUrl: string | null;
  message: string;
}

function isTauri() {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

export function useUpdater() {
  const [checking, setChecking] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [info, setInfo] = useState<UpdateInfo>({ available: false, version: null, downloadUrl: null, message: '' });

  const check = useCallback(async () => {
    setChecking(true);
    setInfo((v) => ({ ...v, message: 'Checking for updates...' }));
    try {
      if (!isTauri()) {
        setInfo({ available: false, version: null, downloadUrl: null, message: 'Updates are available in the desktop app.' });
        return;
      }
      const res = await invoke<UpdateInfo>('check_for_update', { currentVersion: CURRENT_VERSION, releasesApi: RELEASES_API });
      setInfo(res);
    } catch (e) {
      setInfo({ available: false, version: null, downloadUrl: null, message: `Could not check for updates: ${String(e)}` });
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    void check();
  }, [check]);

  const install = useCallback(async () => {
    if (!info.downloadUrl) return;
    setInstalling(true);
    setInfo((v) => ({ ...v, message: 'Downloading installer...' }));
    try {
      await invoke('install_update', { msiUrl: info.downloadUrl });
      setInfo((v) => ({ ...v, message: 'Installer downloaded and started. Follow the setup window.' }));
    } catch (e) {
      setInfo((v) => ({ ...v, message: `Update failed: ${String(e)}` }));
    } finally {
      setInstalling(false);
    }
  }, [info.downloadUrl]);

  return { checking, installing, available: info.available, version: info.version, downloadUrl: info.downloadUrl, message: info.message, check, install };
}
