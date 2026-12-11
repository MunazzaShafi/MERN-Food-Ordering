import { useCreateMyUser } from "@/api/MyUserApi";
import { useAuth0 } from "@auth0/auth0-react";
import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

const AuthCallbackPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth0();
  const { createUser } = useCreateMyUser();
  const hasCreatedUser = useRef(false);

  useEffect(() => {
    const run = async () => {
      if (user?.sub && user?.email && !hasCreatedUser.current) {
        hasCreatedUser.current = true;
        try {
          await createUser({ auth0Id: user.sub, email: user.email });
        } catch (error) {
          console.log(error);
        }
        // ChooseRolePage skips itself if the user already has a role
        navigate("/choose-role");
      }
    };
    run();
  }, [createUser, navigate, user]);

  return <>Loading...</>;
};

export default AuthCallbackPage;