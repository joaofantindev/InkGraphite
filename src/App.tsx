import { AppLayout } from './components/layout/AppLayout';
import { Sidebar } from './components/sidebar/Sidebar';
import { NoteList } from './components/notes/NoteList';
import { EditorPane } from './components/editor/EditorPane';
import { ThemeModal } from './components/theme/ThemeModal';
import { StoreProvider } from './lib/store';
import { ThemeProvider } from './lib/theme';
import './styles/global.css';

export default function App() {
  return (
    <ThemeProvider>
      <StoreProvider>
        <AppLayout
          sidebar={<Sidebar />}
          list={<NoteList />}
          editor={<EditorPane />}
        />
        <ThemeModal />
      </StoreProvider>
    </ThemeProvider>
  );
}
