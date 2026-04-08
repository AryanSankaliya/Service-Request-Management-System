import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { FaSearch, FaTrashAlt } from "react-icons/fa";
import StatusDropdown from "./StatusDropdown";
import StatusTable from "./StatusTable";
import api from "../../src/services/api";
import toast from "react-hot-toast";
import { useConfirm } from "./ui/ConfirmProvider";
import { getErrorMessage } from "../utils/errorHandler";
import InlineLoader from "./ui/InlineLoader";

function Requestlist({ role }) {
  const confirm = useConfirm();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const initialSearch = queryParams.get("search") || "";

  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [statusFilter, setStatusFilter] = useState("All");

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  const getStatusStyle = (status) => {
    const s = status?.toLowerCase() || "";
    if (s.includes("assigned"))
      return { bg: "bg-blue-100", text: "text-blue-600" };
    if (s.includes("pending"))
      return { bg: "bg-yellow-100", text: "text-yellow-600" };
    if (s.includes("progress"))
      return { bg: "bg-indigo-100", text: "text-indigo-600" };
    if (s.includes("resolved") || s.includes("closed"))
      return { bg: "bg-green-100", text: "text-green-600" };
    if (s.includes("rejected") || s.includes("cancelled"))
      return { bg: "bg-red-100", text: "text-red-600" };
    return { bg: "bg-gray-100", text: "text-gray-600" };
  };

  const getTypeStyle = (type) => {
    const t = type?.toLowerCase() || "";
    if (t.includes("hardware"))
      return { bg: "bg-purple-100", text: "text-purple-600" };
    if (t.includes("software"))
      return { bg: "bg-pink-100", text: "text-pink-600" };
    if (t.includes("network"))
      return { bg: "bg-indigo-100", text: "text-indigo-600" };
    return { bg: "bg-gray-100", text: "text-gray-800" };
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const user = JSON.parse(localStorage.getItem("user"));
        const response = await api.get("/request/");

        if (!response.data.error) {
          // Sort by Newest First
          const allTickets = response.data.data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
          let filteredTickets = [];

          if (role === "Hod" || role === "Admin") {
            filteredTickets = allTickets;
          } else if (role === "Technician") {
            filteredTickets = allTickets.filter(
              (ticket) =>
                ticket.assignedToUserId?._id === user._id ||
                ticket.assignedToUserId === user._id,
            );
          } else {
            filteredTickets = allTickets.filter(
              (ticket) =>
                ticket.createdByUserId === user._id ||
                ticket.createdByUserId?._id === user._id,
            );
          }

          const formattedData = filteredTickets.map((ticket) => {
            const typeName =
              ticket.serviceRequestTypeId?.serviceRequestTypeName || "General";
            const statusName =
              ticket.serviceRequestStatusId?.serviceRequestStatusName ||
              "Pending";

            const typeStyle = getTypeStyle(typeName);
            const statusStyle = getStatusStyle(statusName);

            return {
              id: ticket.serviceRequestNo
                ? `#${ticket.serviceRequestNo.slice(-6)}`
                : `#${ticket._id.slice(-6).toUpperCase()}`,
              title: ticket.serviceRequestTitle,
              type: typeName,
              typeBg: typeStyle.bg,
              typeText: typeStyle.text,
              status: statusName,
              statusBg: statusStyle.bg,
              statusText: statusStyle.text,
              date: new Date(ticket.createdAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "short",
                day: "numeric",
              }),
              fullData: ticket,
            };
          });
          setData(formattedData);
        }
      } catch (error) {
        console.error("Error loading tickets:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [role]);

  const handleDeleteAll = async () => {
    const isConfirmed = await confirm("Delete All Requests", "Are you sure? All service requests will be permanently deleted!");
    if (!isConfirmed) return;

    try {
      const res = await api.delete("/request/all");
      if (!res.data.error) {
        toast.success(res.data.message || "All requests have been deleted!");
        setData([]);
      } else {
        toast.error(getErrorMessage(res.data.message));
      }
    } catch (error) {
      console.error("Delete All Error:", error);
      toast.error(getErrorMessage(error, "Server error while deleting all requests!"));
    }
  };

  const filteredData = data.filter((item) => {
    const matchesStatus =
      statusFilter === "All" ||
      item.status?.toLowerCase() === statusFilter.toLowerCase();

    const matchesSearch =
      item.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.title.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesStatus && matchesSearch;
  });

  return (
    <>
      <div className="w-full bg-white rounded-3xl shadow-md flex flex-wrap items-center justify-between p-4 gap-4">
        {/* LEFT GROUP: Search */}
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
          <div className="flex items-center gap-2 border-2 border-gray-300 rounded-full px-4 py-2 w-full sm:w-64 transition focus-within:border-teal-500">
            <FaSearch className="text-teal-400" />
            <input
              type="text"
              placeholder="Search by ID, Title"
              className="w-full bg-transparent text-sm text-gray-700 outline-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* RIGHT: Status Dropdown */}
          <div className="flex gap-3 w-full sm:w-auto mt-2 sm:mt-0">
            <div className="w-full sm:w-auto">
              <StatusDropdown value={statusFilter} onChange={setStatusFilter} />
            </div>
          </div>
        </div>

        {/* Delete All Button - Only for Hod/Admin */}
        {(role === "Hod" || role === "Admin") && (
          <div className="w-full md:w-auto flex justify-end">
            <button
              onClick={handleDeleteAll}
              className="flex items-center justify-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white text-sm font-semibold rounded-full transition shadow-sm w-full md:w-auto"
            >
              <FaTrashAlt className="w-3.5 h-3.5" />
              Delete All Requests
            </button>
          </div>
        )}
      </div>

      {loading ? (
      <InlineLoader label="Loading your tickets..." />
      ) : filteredData.length === 0 ? (
        <div className="p-10 text-center text-gray-500 bg-white mt-5 rounded-3xl shadow-md">
          No requests found.
        </div>
      ) : (
        <StatusTable data={filteredData} role={role} />
      )}
    </>
  );
}

export default Requestlist;
