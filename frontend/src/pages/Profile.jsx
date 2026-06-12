import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import API from "../api/axios";

export default function Profile() {
  const { user, login } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState("profile");
  const fileInputRef = useRef(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);

  const [profileForm, setProfileForm] = useState({
    name: user?.name || "",
    bio: user?.bio || "",
    careerGoal: user?.careerGoal || "",
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [profileMsg, setProfileMsg] = useState({ type: "", text: "" });
  const [passwordMsg, setPasswordMsg] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(false);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setSelectedFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setProfileMsg({ type: "", text: "" });
    try {
      const formData = new FormData();
      formData.append("name", profileForm.name);
      formData.append("bio", profileForm.bio);
      formData.append("careerGoal", profileForm.careerGoal);
      if (selectedFile) {
        formData.append("avatar", selectedFile);
      }

      const { data } = await API.put("/auth/profile", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      login({ ...user, ...data });
      setProfileMsg({ type: "success", text: "✅ Profile updated successfully!" });
      setSelectedFile(null);
      setAvatarPreview(null);
    } catch (err) {
      setProfileMsg({ type: "error", text: err.response?.data?.message || "Error occurred" });
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordMsg({ type: "error", text: "New passwords do not match" });
      return;
    }
    setLoading(true);
    setPasswordMsg({ type: "", text: "" });
    try {
      await API.put("/auth/change-password", {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordMsg({ type: "success", text: "✅ Password changed successfully!" });
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      setPasswordMsg({ type: "error", text: err.response?.data?.message || "Error occurred" });
    } finally {
      setLoading(false);
    }
  };

  const currentAvatar = avatarPreview || user?.avatar;

  return (
    <div className={`min-h-screen ${isDark ? "bg-gray-950 text-white" : "bg-gray-50 text-gray-900"}`}>
      {/* Background glows */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-20%] left-[10%] w-96 h-96 bg-purple-700 opacity-10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-[-10%] right-[5%] w-80 h-80 bg-blue-700 opacity-10 rounded-full blur-3xl"></div>
      </div>

      {/* Navbar */}
      <nav className={`relative z-10 border-b ${isDark ? "border-white/10 bg-gray-950/80" : "border-gray-200 bg-white/80"} backdrop-blur sticky top-0`}>
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/dashboard" className={`flex items-center gap-2 transition-all ${isDark ? "text-gray-400 hover:text-white" : "text-gray-500 hover:text-gray-900"}`}>
            <span>←</span>
            <span className="text-sm">Dashboard</span>
          </Link>
          <span className="font-bold">Profile Settings</span>
          <button onClick={toggleTheme} className={`text-sm px-3 py-2 rounded-xl transition-all ${isDark ? "text-gray-400 hover:bg-white/5" : "text-gray-600 hover:bg-gray-100"}`}>
            {isDark ? "☀️" : "🌙"}
          </button>
        </div>
      </nav>

      <div className="relative z-10 max-w-2xl mx-auto px-4 py-10">
        {/* Avatar Section */}
        <div className="text-center mb-8">
          <div className="relative inline-block">
            {currentAvatar ? (
              <img src={currentAvatar} alt="avatar" className="w-24 h-24 rounded-full mx-auto border-2 border-purple-500/40 object-cover" />
            ) : (
              <div className="w-24 h-24 rounded-full bg-purple-600/30 border-2 border-purple-500/40 flex items-center justify-center mx-auto text-4xl font-bold text-purple-300">
                {user?.name?.[0]?.toUpperCase()}
              </div>
            )}
            {/* Upload button */}
            <button
              onClick={() => fileInputRef.current.click()}
              className="absolute bottom-0 right-0 w-7 h-7 bg-purple-600 rounded-full flex items-center justify-center text-white text-sm hover:bg-purple-500 transition-all"
            >
              📷
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              className="hidden"
            />
          </div>
          <h2 className="text-xl font-bold mt-3">{user?.name}</h2>
          <p className={`text-sm ${isDark ? "text-gray-400" : "text-gray-500"}`}>{user?.email}</p>
          {avatarPreview && <p className="text-purple-400 text-xs mt-1">New photo selected — save to apply</p>}
        </div>

        {/* Tabs */}
        <div className={`flex gap-2 mb-6 rounded-xl p-1 ${isDark ? "bg-white/5" : "bg-gray-100"}`}>
          <button
            onClick={() => setActiveTab("profile")}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === "profile" ? "bg-purple-600 text-white" : isDark ? "text-gray-400 hover:text-white" : "text-gray-500 hover:text-gray-900"}`}
          >
            Edit Profile
          </button>
          <button
            onClick={() => setActiveTab("password")}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === "password" ? "bg-purple-600 text-white" : isDark ? "text-gray-400 hover:text-white" : "text-gray-500 hover:text-gray-900"}`}
          >
            Change Password
          </button>
        </div>

        {/* Profile Tab */}
        {activeTab === "profile" && (
          <div className={`backdrop-blur border rounded-2xl p-6 ${isDark ? "bg-white/5 border-white/10" : "bg-white border-gray-200 shadow-sm"}`}>
            {profileMsg.text && (
              <div className={`text-sm rounded-xl px-4 py-3 mb-4 ${profileMsg.type === "success" ? "bg-green-500/10 border border-green-500/30 text-green-400" : "bg-red-500/10 border border-red-500/30 text-red-400"}`}>
                {profileMsg.text}
              </div>
            )}
            <form onSubmit={handleProfileUpdate} className="space-y-4">
              <div>
                <label className={`text-sm mb-1 block ${isDark ? "text-gray-400" : "text-gray-500"}`}>Full Name</label>
                <input
                  type="text"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  className={`w-full border rounded-xl px-4 py-3 focus:outline-none focus:border-purple-500/60 transition-all text-sm ${isDark ? "bg-white/5 border-white/10 text-white" : "bg-gray-50 border-gray-200 text-gray-900"}`}
                />
              </div>
              <div>
                <label className={`text-sm mb-1 block ${isDark ? "text-gray-400" : "text-gray-500"}`}>Bio</label>
                <textarea
                  value={profileForm.bio}
                  onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                  placeholder="Tell us about yourself..."
                  rows={3}
                  className={`w-full border rounded-xl px-4 py-3 focus:outline-none focus:border-purple-500/60 transition-all text-sm resize-none ${isDark ? "bg-white/5 border-white/10 text-white placeholder-gray-500" : "bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400"}`}
                />
              </div>
              <div>
                <label className={`text-sm mb-1 block ${isDark ? "text-gray-400" : "text-gray-500"}`}>Career Goal</label>
                <input
                  type="text"
                  value={profileForm.careerGoal}
                  onChange={(e) => setProfileForm({ ...profileForm, careerGoal: e.target.value })}
                  placeholder="e.g. Full Stack Developer at Google"
                  className={`w-full border rounded-xl px-4 py-3 focus:outline-none focus:border-purple-500/60 transition-all text-sm ${isDark ? "bg-white/5 border-white/10 text-white placeholder-gray-500" : "bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400"}`}
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white py-3 rounded-xl font-medium transition-all text-sm"
              >
                {loading ? "Saving..." : "Save Changes"}
              </button>
            </form>
          </div>
        )}

        {/* Password Tab */}
        {activeTab === "password" && (
          <div className={`backdrop-blur border rounded-2xl p-6 ${isDark ? "bg-white/5 border-white/10" : "bg-white border-gray-200 shadow-sm"}`}>
            {user?.googleId && !user?.password ? (
              <div className="text-center py-8">
                <span className="text-4xl mb-4 block">🔒</span>
                <p className={isDark ? "text-gray-400" : "text-gray-500"}>Google account — password cannot be changed</p>
              </div>
            ) : (
              <>
                {passwordMsg.text && (
                  <div className={`text-sm rounded-xl px-4 py-3 mb-4 ${passwordMsg.type === "success" ? "bg-green-500/10 border border-green-500/30 text-green-400" : "bg-red-500/10 border border-red-500/30 text-red-400"}`}>
                    {passwordMsg.text}
                  </div>
                )}
                <form onSubmit={handlePasswordChange} className="space-y-4">
                  {["currentPassword", "newPassword", "confirmPassword"].map((field) => (
                    <div key={field}>
                      <label className={`text-sm mb-1 block ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                        {field === "currentPassword" ? "Current Password" : field === "newPassword" ? "New Password" : "Confirm New Password"}
                      </label>
                      <input
                        type="password"
                        value={passwordForm[field]}
                        onChange={(e) => setPasswordForm({ ...passwordForm, [field]: e.target.value })}
                        placeholder="••••••••"
                        className={`w-full border rounded-xl px-4 py-3 focus:outline-none focus:border-purple-500/60 transition-all text-sm ${isDark ? "bg-white/5 border-white/10 text-white placeholder-gray-500" : "bg-gray-50 border-gray-200 text-gray-900"}`}
                      />
                    </div>
                  ))}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white py-3 rounded-xl font-medium transition-all text-sm"
                  >
                    {loading ? "Changing..." : "Change Password"}
                  </button>
                </form>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}