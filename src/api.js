const API_URL = "https://route-posts.routemisr.com";

export function getToken() {
  return localStorage.getItem("token");
}

export function saveToken(token) {
  if (token) localStorage.setItem("token", token);
}

export function removeToken() {
  localStorage.removeItem("token");
}

async function request(path, options = {}) {
  const { method = "GET", body, formData } = options;
  const headers = {};
  const token = getToken();

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let requestBody;
  if (formData) {
    requestBody = formData;
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    requestBody = JSON.stringify(body);
  }

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: requestBody,
  });

  let result = null;
  try {
    result = await response.json();
  } catch {

  }

  if (!response.ok || result?.success === false) {
    const errors = result?.errors;
    const errorDetails = Array.isArray(errors)
      ? errors.join(", ")
      : typeof errors === "string"
        ? errors
        : "";

    const message = [result?.message, errorDetails]
      .filter(Boolean)
      .join(" - ");

    const error = new Error(message || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }

  return result;
}

export function pickList(response, ...keys) {
  const data = response?.data;

  if (Array.isArray(data)) return data;

  for (const key of keys) {
    if (Array.isArray(data?.[key])) return data[key];
  }

  if (data && typeof data === "object") {
    const list = Object.values(data).find(Array.isArray);
    if (list) return list;
  }

  return [];
}

export function pickOne(response, ...keys) {
  const data = response?.data;
  if (!data) return null;

  for (const key of keys) {
    if (data[key] && typeof data[key] === "object") return data[key];
  }

  return data;
}

function makeFormData(values) {
  const form = new FormData();

  Object.entries(values).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      form.append(key, value);
    }
  });

  return form;
}

export const api = {
  signup: (data) => request("/users/signup", { method: "POST", body: data }),
  signin: (data) => request("/users/signin", { method: "POST", body: data }),
  profile: () => request("/users/profile-data"),
  changePassword: (data) =>
    request("/users/change-password", { method: "PATCH", body: data }),

  posts: (page = 1, limit = 20) =>
    request(`/posts?page=${page}&limit=${limit}`),
  userPosts: (userId) => request(`/users/${userId}/posts`),
  post: (postId) => request(`/posts/${postId}`),
  createPost: (data) =>
    request("/posts", { method: "POST", formData: makeFormData(data) }),
  updatePost: (postId, data) =>
    request(`/posts/${postId}`, {
      method: "PUT",
      formData: makeFormData(data),
    }),
  deletePost: (postId) =>
    request(`/posts/${postId}`, { method: "DELETE" }),

  comments: (postId, page = 1, limit = 50) =>
    request(`/posts/${postId}/comments?page=${page}&limit=${limit}`),
  createComment: (postId, data) =>
    request(`/posts/${postId}/comments`, {
      method: "POST",
      formData: makeFormData(data),
    }),
  updateComment: (postId, commentId, data) =>
    request(`/posts/${postId}/comments/${commentId}`, {
      method: "PUT",
      formData: makeFormData(data),
    }),
  deleteComment: (postId, commentId) =>
    request(`/posts/${postId}/comments/${commentId}`, { method: "DELETE" }),
};
