
import { User } from "@/types";
import { useAuth0 } from "@auth0/auth0-react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "react-query";
import { toast } from "sonner";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// ==========================================
// 1. GET CURRENT USER
// ==========================================

export const useGetMyUser = () => {
  const { getAccessTokenSilently } = useAuth0();

  const getMyUserRequest = async (): Promise<User> => {
    const accessToken = await getAccessTokenSilently();

    const response = await fetch(`${API_BASE_URL}/api/my/user`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error("Failed to fetch user");
    }

    return response.json();
  };

  const {
    data: currentUser,
    isLoading,
    error,
  } = useQuery<User, Error>(
    "fetchCurrentUser",
    getMyUserRequest,
    {
      onError: (error) => {
        toast.error(error.message);
      },
    }
  );

  return { currentUser, isLoading, error };
};

// ==========================================
// 2. CREATE CURRENT USER
// ==========================================

type CreateUserRequest = {
  auth0Id: string;
  email: string;
};

export const useCreateMyUser = () => {
  const { getAccessTokenSilently } = useAuth0();

  const createMyUserRequest = async (
    user: CreateUserRequest
  ): Promise<void> => {
    const accessToken = await getAccessTokenSilently();

    const response = await fetch(`${API_BASE_URL}/api/my/user`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(user),
    });

    if (!response.ok) {
      throw new Error("Failed to create user");
    }
  };

  const {
    mutateAsync: createUser,
    isLoading,
    isError,
    isSuccess,
  } = useMutation<void, Error, CreateUserRequest>(
    createMyUserRequest,
    {
      onSuccess: () => {
        toast.success("User created successfully!");
      },
      onError: (error) => {
        toast.error(error.message);
      },
    }
  );

  return {
    createUser,
    isLoading,
    isError,
    isSuccess,
  };
};

// ==========================================
// 3. UPDATE USER PROFILE
// ==========================================

type UpdateMyUserRequest = {
  name: string;
  addressLine1: string;
  city: string;
  country: string;
};

export const useUpdateMyUser = () => {
  const { getAccessTokenSilently } = useAuth0();

  const updateMyUserRequest = async (
    formData: UpdateMyUserRequest
  ) => {
    const accessToken = await getAccessTokenSilently();

    const response = await fetch(`${API_BASE_URL}/api/my/user`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    });

    if (!response.ok) {
      throw new Error("Failed to update user");
    }

    return response.json();
  };

  const {
    mutateAsync: updateUser,
    isLoading,
    isSuccess,
    isError,
  } = useMutation(updateMyUserRequest, {
    onSuccess: () => {
      toast.success("User profile updated!");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  return {
    updateUser,
    isLoading,
    isSuccess,
    isError,
  };
};

// ==========================================
// 4. SET USER ROLE
// ==========================================

export const useSetMyRole = () => {
  const { getAccessTokenSilently } = useAuth0();
  const queryClient = useQueryClient();

  const setRoleRequest = async (
    role: "customer" | "owner"
  ) => {
    const accessToken = await getAccessTokenSilently();

    const response = await fetch(`${API_BASE_URL}/api/my/user/role`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ role }),
    });

    if (!response.ok) {
      throw new Error("Unable to save your choice");
    }

    return response.json();
  };

  const {
    mutateAsync: setRole,
    isLoading,
  } = useMutation(setRoleRequest, {
    onSuccess: () => {
      queryClient.invalidateQueries("fetchCurrentUser");
      toast.success("Your role has been saved!");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  return { setRole, isLoading };
};
