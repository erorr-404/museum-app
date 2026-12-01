import PublicLayout from "./layouts/PublicLayout";
import StaffLayout from "./layouts/StaffLayout";

function App() {
  const isStaff: boolean = false;

  return <div>{isStaff ? <StaffLayout /> : <PublicLayout />}</div>;
}

export default App;
