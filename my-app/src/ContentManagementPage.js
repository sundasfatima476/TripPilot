import React, { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "./AuthContext";
import "./ContentManagementPage.css";

const TYPE_META = {
  flights: { label: "Flight", icon: "fa-plane" },
  hotels:  { label: "Hotel",  icon: "fa-hotel" },
  buses:   { label: "Bus",    icon: "fa-bus" },
  cars:    { label: "Car",    icon: "fa-car" },
};

const ContentManagementPage = () => {
  const baseURL = window.location.hostname === "localhost"
    ? "http://localhost:5000"
    : "";

  const { currentUser } = useAuth();

  const allowedTypes = currentUser?.adminServices?.includes('all')
    ? Object.keys(TYPE_META)
    : (currentUser?.adminServices || []).filter(s => TYPE_META[s]);

  const [items, setItems]         = useState([]);
  const [form, setForm]           = useState({ type: "", title: "", price: "" });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading]     = useState(false);

  // Set form type once currentUser/allowedTypes is ready
  useEffect(() => {
    if (allowedTypes.length > 0 && !form.type) {
      setForm(f => ({ ...f, type: allowedTypes[0] }));
    }
  }, [currentUser]);

  useEffect(() => { fetchItems(); }, []);

  const fetchItems = async () => {
    try {
      const response = await axios.get(`${baseURL}/api/content`);
      if (response.data.success) setItems(response.data.items);
    } catch (error) {
      console.error("Error fetching content:", error);
    }
  };

  // Filter items to only show allowed types
  const filteredItems = items.filter(item => allowedTypes.includes(item.type));

  // Count only allowed types
  const counts = {};
  allowedTypes.forEach(type => { counts[type] = 0; });
  filteredItems.forEach(item => { if (counts[item.type] !== undefined) counts[item.type]++; });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.price) return;
    try {
      setLoading(true);
      if (editingId) {
        const response = await axios.put(`${baseURL}/api/content/${editingId}`, form);
        if (response.data.success) {
          await fetchItems();
          setEditingId(null);
        }
      } else {
        const response = await axios.post(`${baseURL}/api/content`, form);
        if (response.data.success) {
          await fetchItems();
        }
      }
      setForm({ type: allowedTypes[0], title: "", price: "" });
    } catch (error) {
      console.error("Error saving content:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (item) => {
    setForm({ type: item.type, title: item.title, price: item.price });
    setEditingId(item._id);
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${baseURL}/api/content/${id}`);
      await fetchItems();
    } catch (error) {
      console.error("Error deleting:", error);
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm({ type: allowedTypes[0], title: "", price: "" });
  };

  return (
    <div className="content-management-page">

      {/* Header */}
      <div className="cm-header">
        <div className="cm-header-left">
          <h1>
            <i className="fas fa-layer-group"></i>
            Content Management
          </h1>
        </div>
      </div>

      {/* Stats — only allowed types */}
      {allowedTypes.length > 1 && (
      <div className="cm-stats">
        {allowedTypes.map(key => (
          <div className="cm-stat-card" key={key}>
            <div className={`cm-stat-icon ${key}`}>
              <i className={`fas ${TYPE_META[key].icon}`}></i>
            </div>
            <div className="cm-stat-info">
              <span>{counts[key]}</span>
              <small>{TYPE_META[key].label}s Listed</small>
            </div>
          </div>
        ))}
      </div>
)}
      {/* Form */}
      <div className={`cm-form-card ${editingId ? "editing" : ""}`}>
        <div className="cm-form-title">
          <i className={`fas ${editingId ? "fa-edit" : "fa-plus-circle"}`}></i>
          {editingId ? "Edit Entry" : "Add New Entry"}
        </div>

        {editingId && (
          <div className="editing-banner">
            <i className="fas fa-info-circle"></i>
            Editing existing item — make your changes below
          </div>
        )}

        <form onSubmit={handleSubmit} className="content-form">

          {allowedTypes.length > 1 && (
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
            >
              {allowedTypes.map(key => (
                <option key={key} value={key}>{TYPE_META[key].label}</option>
              ))}
            </select>
          )}

          <input
            type="text"
            placeholder="Title / Route / Code"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />

          <input
            type="number"
            placeholder="Price (PKR)"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
          />

          <button type="submit" className="btn-add" disabled={loading}>
            <i className={`fas ${loading ? "fa-spinner fa-spin" : editingId ? "fa-check" : "fa-plus"}`}></i>
            {loading ? "Saving..." : editingId ? "Update" : "Add"}
          </button>

          {editingId && (
            <button type="button" className="btn-cancel" onClick={cancelEdit}>
              <i className="fas fa-times"></i> Cancel
            </button>
          )}
        </form>
      </div>

      {/* Table */}
      <div className="cm-table-card">
        <div className="cm-table-header">
          <h2><i className="fas fa-list"></i> All Listings</h2>
          <span className="cm-count-badge">{filteredItems.length} total</span>
        </div>

        {filteredItems.length === 0 ? (
          <div className="cm-empty">
            <i className="fas fa-inbox"></i>
            <h3>No listings yet</h3>
            <p>Add your first entry using the form above.</p>
          </div>
        ) : (
          <table className="content-table">
            <thead>
              <tr>
                <th><i className="fas fa-tag" style={{marginRight:6}}></i>Type</th>
                <th><i className="fas fa-align-left" style={{marginRight:6}}></i>Title / Code</th>
                <th><i className="fas fa-money-bill-wave" style={{marginRight:6}}></i>Price</th>
                <th><i className="fas fa-cog" style={{marginRight:6}}></i>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map((item) => (
                <tr key={item._id}>
                  <td>
                    <span className={`type-pill ${item.type}`}>
                      <i className={`fas ${TYPE_META[item.type]?.icon}`}></i>
                      {TYPE_META[item.type]?.label || item.type}
                    </span>
                  </td>
                  <td>{item.title}</td>
                  <td className="price-cell">PKR {Number(item.price).toLocaleString()}</td>
                  <td>
                    <div className="actions-cell">
                      <button className="btn-edit" onClick={() => handleEdit(item)}>
                        <i className="fas fa-edit"></i> Edit
                      </button>
                      <button className="btn-delete" onClick={() => handleDelete(item._id)}>
                        <i className="fas fa-trash-alt"></i> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

    </div>
  );
};

export default ContentManagementPage;