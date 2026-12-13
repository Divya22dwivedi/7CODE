// src/pages/learningGround/Login.jsx

import Header from "../../components/learningGround/Header";
import Footer2 from "../../components/learningGround/Footer";

import LoginCard from "./login/LoginCard";
import LoginNoticeBar from "./login/LoginNoticeBar";

import {
  useLoginForm,
} from "./login/useLoginForm";

const Login = ({
  isModal = false,
}) => {
  const form =
    useLoginForm();

  // ------------------------------------------
  // MODAL
  // ------------------------------------------

  if (isModal) {
    return (
      <div className="relative z-[60]">
        <LoginCard
          isModal={true}
          form={form}
        />
      </div>
    );
  }

  // ------------------------------------------
  // FULL PAGE
  // ------------------------------------------

  return (
    <div
      className="
        auth-page
        min-h-screen
        flex
        flex-col
      "
      style={{
        background:
          "linear-gradient(90deg, #fce4ec 0%, #ffffff 50%, #e0f7fa 100%)",

        border:
          "1px solid rgba(0,0,0,0.05)",
      }}
    >

      <Header />

      <LoginNoticeBar />

      <main className="
        flex-grow
        flex
        items-center
        justify-center
        p-2
      ">
        <LoginCard
          isModal={false}
          form={form}
        />
      </main>

      <Footer2 />

    </div>
  );
};

export default Login;