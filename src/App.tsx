import { Routes, Route } from 'react-router-dom'
import MainLayout from './components/layout/MainLayout'
import Home from './pages/Home'
import FacilityInfo from './pages/FacilityInfo'
import InspectionForm from './pages/InspectionForm'
import PhotoAlbum from './pages/PhotoAlbum'
import RepairReport from './pages/RepairReport'
import Blackboard from './pages/Blackboard'
import ExportSettings from './pages/ExportSettings'

function App() {
  return (
    <Routes>
      <Route path="/" element={<MainLayout />}>
        <Route index element={<Home />} />
        <Route path="facility" element={<FacilityInfo />} />
        <Route path="inspection" element={<InspectionForm />} />
        <Route path="photo-album" element={<PhotoAlbum />} />
        <Route path="repair-report" element={<RepairReport />} />
        <Route path="blackboard" element={<Blackboard />} />
        <Route path="export" element={<ExportSettings />} />
      </Route>
    </Routes>
  )
}

export default App
