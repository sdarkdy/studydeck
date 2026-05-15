import { RouterProvider } from "react-router-dom";

import ToastContainer from "./components/ToastContainer";
import UsernameSetup from "./components/UsernameSetup";
import { router } from "./routes/AppRoutes";
import { useStudyStore } from "./store/useStudyStore";

function App() {
  const username = useStudyStore((state) => state.username);

  return (
    <>
      {username ? <RouterProvider router={router} /> : <UsernameSetup />}
      <ToastContainer />
    </>
  );
}

export default App;
