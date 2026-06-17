import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Dashboard from "@/pages/Dashboard";
import TurbineList from "@/pages/turbines/TurbineList";
import TurbineDetail from "@/pages/turbines/TurbineDetail";
import SailingPlan from "@/pages/sailing/SailingPlan";
import CreateSailingPlan from "@/pages/sailing/CreateSailingPlan";
import InspectionTask from "@/pages/inspection/InspectionTask";
import InspectionCheckin from "@/pages/inspection/InspectionCheckin";
import WorkOrderList from "@/pages/workorders/WorkOrderList";
import WorkOrderDetail from "@/pages/workorders/WorkOrderDetail";
import CreateWorkOrder from "@/pages/workorders/CreateWorkOrder";
import SparePartsInventory from "@/pages/spareparts/SparePartsInventory";
import PersonnelQualification from "@/pages/personnel/PersonnelQualification";
import GenerationStatistics from "@/pages/statistics/GenerationStatistics";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/turbines" element={<TurbineList />} />
        <Route path="/turbines/:id" element={<TurbineDetail />} />
        <Route path="/sailing" element={<SailingPlan />} />
        <Route path="/sailing/create" element={<CreateSailingPlan />} />
        <Route path="/inspection" element={<InspectionTask />} />
        <Route path="/inspection/:id" element={<InspectionCheckin />} />
        <Route path="/workorders" element={<WorkOrderList />} />
        <Route path="/workorders/create" element={<CreateWorkOrder />} />
        <Route path="/workorders/:id" element={<WorkOrderDetail />} />
        <Route path="/spareparts" element={<SparePartsInventory />} />
        <Route path="/personnel" element={<PersonnelQualification />} />
        <Route path="/statistics" element={<GenerationStatistics />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
