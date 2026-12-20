import { AppLayout } from './components/layout/AppLayout';
import { Sidebar } from './components/sidebar/Sidebar';
import { NoteList } from './components/notes/NoteList';
import { EditorPane } from './components/editor/EditorPane';
import { StoreProvider } from './lib/store';
import './styles/global.css';

export default function App() {
  return (
    <StoreProvider>
      <AppLayout
        sidebar={<Sidebar />}
        list={<NoteList />}
        editor={<EditorPane />}
      />
    </StoreProvider>
  );
}
