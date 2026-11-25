import {
  clearSelectedAppSession,
  getAuthToken,
  getSelectedAppSession,
  setSelectedAppSession,
} from "@/lib/session";
import type {
  Application,
  CreateApplicationState,
  UpdateApplicationState,
} from "@/types";

const revalidatePath = (_path: string) => {};
const redirect = (path: string) => {
  if (typeof window !== "undefined") window.location.href = path;
};
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "";

interface BackendResponse<T = unknown> {
  status: boolean;
  message: string;
  data: T | null;
  error: {
    message?: string;
    code?: string;
  } | null;
}

interface ApplicationsData {
  applications: Application[];
}

/**
 * Fetches all applications registered to the authenticated user.
 */
export async function getApplicationsAction(): Promise<Application[]> {
  const token = await getAuthToken();
  if (!token) {
    return [];
  }

  try {
    let res = await fetch(`${BACKEND_URL}/api/v1/application`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    if (res.status === 404) {
      res = await fetch(`${BACKEND_URL}/application`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });
    }

    if (!res.ok) {
      return [];
    }

    const body = (await res.json()) as BackendResponse<ApplicationsData>;
    if (body.status && body.data?.applications) {
      return body.data.applications;
    }

    return [];
  } catch (_error) {
    return [];
  }
}

/**
 * BFF Server Action to create a new application.
 */
export async function createApplicationAction(
  _prevState: CreateApplicationState,
  formData: FormData,
): Promise<CreateApplicationState> {
  const token = await getAuthToken();
  if (!token) {
    return {
      success: false,
      message: "Authentication required.",
      errors: {
        _form: ["You must be signed in to create an application."],
      },
    };
  }

  const name = (formData.get("name") as string)?.trim() ?? "";
  const description = (formData.get("description") as string)?.trim() ?? "";
  const logo_url = (formData.get("logo_url") as string)?.trim() || "";

  const errors: CreateApplicationState["errors"] = {};

  if (!name) {
    errors.name = ["Application name is required."];
  } else if (name.length > 255) {
    errors.name = ["Application name must be under 255 characters."];
  }

  if (!description) {
    errors.description = ["Description is required."];
  } else if (description.length < 10) {
    errors.description = ["Description must be at least 10 characters long."];
  }

  if (logo_url && logo_url.length > 500) {
    errors.logo_url = ["Logo URL must be under 500 characters."];
  }

  if (Object.keys(errors).length > 0) {
    return {
      success: false,
      message: "Please correct the form errors.",
      errors,
    };
  }

  try {
    const payload: { name: string; description: string; logo_url?: string } = {
      name,
      description,
    };
    if (logo_url) {
      payload.logo_url = logo_url;
    }

    let res = await fetch(`${BACKEND_URL}/api/v1/application/create`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
      cache: "no-store",
    });

    if (res.status === 404) {
      res = await fetch(`${BACKEND_URL}/application/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
        cache: "no-store",
      });
    }

    const body = (await res.json()) as BackendResponse<Application>;

    if (!res.ok || !body.status || !body.data) {
      const code = body.error?.code;
      if (code === "Application Already Exist") {
        return {
          success: false,
          message: "An application with this name already exists.",
          errors: {
            name: ["An application with this name already exists."],
          },
        };
      }

      const errorMsg =
        body.error?.message || body.message || "Failed to create application.";

      return {
        success: false,
        message: errorMsg,
        errors: {
          _form: [errorMsg],
        },
      };
    }

    revalidatePath("/");
    return {
      success: true,
      message: "Application created successfully.",
      application: body.data,
    };
  } catch (_error) {
    return {
      success: false,
      message: "Unable to connect to application service. Please try again.",
      errors: {
        _form: ["Application service unreachable. Ensure backend is running."],
      },
    };
  }
}

/**
 * BFF Server Action to select an active application.
 */
export async function selectApplicationAction(
  app: Application,
): Promise<{ success: boolean; message?: string }> {
  const token = await getAuthToken();
  if (!token) {
    return {
      success: false,
      message: "Authentication required.",
    };
  }

  await setSelectedAppSession(app);
  return { success: true };
}

/**
 * BFF Server Action to clear active application and return to application selector.
 */
export async function clearSelectedApplicationAction(): Promise<void> {
  await clearSelectedAppSession();
  redirect("/?switch=true");
}

/**
 * BFF Server Action to delete an application.
 */
export async function deleteApplicationAction(
  applicationId: string,
): Promise<{ success: boolean; message?: string }> {
  const token = await getAuthToken();
  if (!token) {
    return {
      success: false,
      message: "Authentication required.",
    };
  }

  if (!applicationId) {
    return {
      success: false,
      message: "Application ID is required.",
    };
  }

  try {
    let res = await fetch(`${BACKEND_URL}/api/v1/application/${applicationId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    if (res.status === 404) {
      res = await fetch(`${BACKEND_URL}/application/${applicationId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });
    }

    const body = (await res.json()) as BackendResponse<Application>;

    if (!res.ok || !body.status) {
      return {
        success: false,
        message:
          body.error?.message || body.message || "Failed to delete application.",
      };
    }

    // Clear active session if deleting currently selected application
    const activeApp = await getSelectedAppSession();
    if (activeApp && activeApp.id === applicationId) {
      await clearSelectedAppSession();
    }

    revalidatePath("/");
    return {
      success: true,
      message: "Application deleted successfully.",
    };
  } catch (_error) {
    return {
      success: false,
      message: "Unable to connect to application service. Please try again.",
    };
  }
}

/**
 * BFF Server Action to update an existing application.
 */
export async function updateApplicationAction(
  applicationId: string,
  _prevState: UpdateApplicationState,
  formData: FormData,
): Promise<UpdateApplicationState> {
  const token = await getAuthToken();
  if (!token) {
    return {
      success: false,
      message: "Authentication required.",
      errors: {
        _form: ["You must be signed in to update an application."],
      },
    };
  }

  const name = (formData.get("name") as string)?.trim() ?? "";
  const description = (formData.get("description") as string)?.trim() ?? "";
  const logo_url = (formData.get("logo_url") as string)?.trim() || "";

  const errors: UpdateApplicationState["errors"] = {};

  if (!name) {
    errors.name = ["Application name is required."];
  } else if (name.length < 2) {
    errors.name = ["Application name must be at least 2 characters."];
  }

  if (logo_url && !logo_url.startsWith("http://") && !logo_url.startsWith("https://")) {
    errors.logo_url = ["Logo URL must start with http:// or https://"];
  }

  if (Object.keys(errors).length > 0) {
    return {
      success: false,
      errors,
    };
  }

  try {
    let res = await fetch(`${BACKEND_URL}/api/v1/application/${applicationId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        id: applicationId,
        name,
        description,
        logo_url: logo_url || undefined,
      }),
      cache: "no-store",
    });

    if (res.status === 404) {
      res = await fetch(`${BACKEND_URL}/application/${applicationId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          id: applicationId,
          name,
          description,
          logo_url: logo_url || undefined,
        }),
        cache: "no-store",
      });
    }

    const body = (await res.json()) as BackendResponse<Application>;

    if (!res.ok || !body.status || !body.data) {
      return {
        success: false,
        message: body.error?.message || body.message || "Failed to update application.",
        errors: {
          _form: [body.error?.message || body.message || "Failed to update application."],
        },
      };
    }

    // Update active session if updating currently selected application
    const activeApp = await getSelectedAppSession();
    if (activeApp && activeApp.id === applicationId) {
      await setSelectedAppSession(body.data);
    }

    revalidatePath("/");
    return {
      success: true,
      message: "Application updated successfully.",
      application: body.data,
    };
  } catch (_error) {
    return {
      success: false,
      message: "Unable to connect to application service. Please try again.",
      errors: {
        _form: ["Unable to connect to application service. Please try again."],
      },
    };
  }
}

