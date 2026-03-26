const Notification = require("../models/Notification.model");
const UserModel = require("../models/User.model");
const ServiceRequest = require("../models/ServiceRequest.model");
const ServiceRequestStatus = require("../models/ServiceRequestStatus.model");
const StaffModel = require("../models/Staff.model");

// Helper to get the correct User ID for notifications
const getNotificationRecipientId = async (req) => {
    if (req.user && req.user.email) {
        const userAccount = await UserModel.findOne({ email: req.user.email });
        if (userAccount) return userAccount._id;
    }
    return req.user._id;
};

// Get notifications for a user
exports.getUserNotifications = async (req, res) => {
    try {
        const recipientId = await getNotificationRecipientId(req);
        const notifications = await Notification.find({ recipient: recipientId })
            .sort({ createdAt: -1 })
            .limit(20);
        const unreadCount = await Notification.countDocuments({ recipient: recipientId, isRead: false });
        res.status(200).json({ success: true, data: notifications, unreadCount });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Mark a single notification as read
exports.markAsRead = async (req, res) => {
    try {
        const recipientId = await getNotificationRecipientId(req);
        const notification = await Notification.findOneAndUpdate(
            { _id: req.params.id, recipient: recipientId },
            { isRead: true },
            { new: true }
        );
        res.status(200).json({ success: true, data: notification });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Mark all as read
exports.markAllAsRead = async (req, res) => {
    try {
        const recipientId = await getNotificationRecipientId(req);
        await Notification.updateMany({ recipient: recipientId, isRead: false }, { isRead: true });
        res.status(200).json({ success: true, message: "All notifications marked as read" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// GET /notification/summary — Role-based smart summary
exports.getSummary = async (req, res) => {
    try {
        const { role, userId } = req.query;

        // Helper: get status ID by systemName
        const statusMap = await ServiceRequestStatus.find({});
        const getId = (name) => statusMap.find(s => s.serviceRequestStatusSystemName === name)?._id;

        const pendingId   = getId("PENDING");
        const assignedId  = getId("ASSIGNED");
        const inProgId    = getId("IN_PROGRESS");
        const resolvedId  = getId("RESOLVED");
        const closedId    = getId("CLOSED");

        let summary = {};

        if (role === "Hod") {
            const [newReqs, autoAssigned, pendingAssign, highPriorityPending, completed] = await Promise.all([
                ServiceRequest.countDocuments({ serviceRequestStatusId: pendingId }),
                ServiceRequest.countDocuments({ serviceRequestStatusId: assignedId }),
                ServiceRequest.countDocuments({ serviceRequestStatusId: pendingId, assignedToUserId: null }),
                ServiceRequest.countDocuments({
                    serviceRequestStatusId: { $in: [pendingId, assignedId, inProgId] },
                    priorityLevel: "High"
                }),
                ServiceRequest.countDocuments({ serviceRequestStatusId: { $in: [resolvedId, closedId] } })
            ]);
            summary = { newReqs, autoAssigned, pendingAssign, highPriorityPending, completed };

        } else if (role === "User") {
            const [pending, inProgress, completed] = await Promise.all([
                ServiceRequest.countDocuments({ createdByUserId: userId, serviceRequestStatusId: pendingId }),
                ServiceRequest.countDocuments({ createdByUserId: userId, serviceRequestStatusId: inProgId }),
                ServiceRequest.countDocuments({ createdByUserId: userId, serviceRequestStatusId: { $in: [resolvedId, closedId] } })
            ]);
            summary = { pending, inProgress, completed };

        } else if (role === "Technician") {
            // Find staff account from logged-in user
            let staffId = null;
            if (req.user && req.user.email) {
                const staff = await StaffModel.findOne({ email: req.user.email });
                if (staff) staffId = staff._id;
            }
            const techFilter = staffId ? { assignedToUserId: staffId } : { assignedToUserId: userId };

            const [high, medium, low, pendingWork] = await Promise.all([
                ServiceRequest.countDocuments({ ...techFilter, priorityLevel: "High" }),
                ServiceRequest.countDocuments({ ...techFilter, priorityLevel: "Medium" }),
                ServiceRequest.countDocuments({ ...techFilter, priorityLevel: "Low" }),
                ServiceRequest.countDocuments({ ...techFilter, serviceRequestStatusId: { $in: [assignedId, inProgId] } })
            ]);
            summary = { high, medium, low, pendingWork };
        }

        res.status(200).json({ success: true, role, data: summary });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
