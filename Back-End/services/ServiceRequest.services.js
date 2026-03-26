const ServiceRequestModel = require("../models/ServiceRequest.model");
const ServiceRequestStatusModel = require("../models/ServiceRequestStatus.model");
const ServiceRequestTypeWisePersonModel = require("../models/ServiceRequestTypeWisePerson.model");
const UserModel = require("../models/User.model");
const StaffModel = require("../models/Staff.model");
const NotificationModel = require("../models/Notification.model");
const ServiceRequestTypeModel = require("../models/ServiceRequestType.model");
const ServiceDeptPersonModel = require("../models/ServiceDeptPerson.model");
const emailService = require("./email.service");


async function getAll(filter = {}) {
  try {
    const data = await ServiceRequestModel.find(filter)
      .populate("serviceRequestTypeId")
      .populate("serviceRequestStatusId")
      .populate("createdByUserId", "firstName lastName email")
      .populate("assignedToUserId", "firstName lastName email")
      .sort({ createdAt: -1 });

    return {
      error: false,
      data,
      message: "Get ServiceRequest list",
    };
  } catch (error) {
    return {
      error: true,
      message: error.message,
    };
  }
}

async function getById(id) {
  try {
    const data = await ServiceRequestModel.findById(id)
      .populate("serviceRequestTypeId")
      .populate("serviceRequestStatusId")
      .populate("createdByUserId", "firstName lastName email")
      .populate("assignedToUserId", "firstName lastName email");

    return {
      error: false,
      data,
      message: "Get ServiceRequest by id",
    };
  } catch (error) {
    return {
      error: true,
      message: error.message,
    };
  }
}

async function insert(formData) {
  try {
    const statusPending = await ServiceRequestStatusModel.findOne({
      serviceRequestStatusSystemName: "PENDING",
    });
    const statusAssigned = await ServiceRequestStatusModel.findOne({
      serviceRequestStatusSystemName: "ASSIGNED",
    });

    if (!statusPending || !statusAssigned) {
      throw new Error(
        "Master Data Error: PENDING or ASSIGNED status not found in DB (Check SystemName)",
      );
    }
    // automatic mapping for staff and request
    const mapping = await ServiceRequestTypeWisePersonModel.findOne({
      serviceRequestTypeId: formData.serviceRequestTypeId,
    });

    let finalStatusId = statusPending._id;
    let assignedUserId = null;
    let statusDesc = "Request created, waiting for HOD approval";

    if (mapping && mapping.staffId) {
      finalStatusId = statusAssigned._id;
      assignedUserId = mapping.staffId;
      statusDesc = "Auto-assigned based on Service Type";
    }

    const finalData = {
      ...formData,
      serviceRequestStatusId: finalStatusId,
      assignedToUserId: assignedUserId,
      serviceRequestStatusDescription: statusDesc,
      serviceRequestNo: "SR-" + Date.now(),
      serviceRequestDateTime: new Date(),
    };

    const data = await ServiceRequestModel.create(finalData);

    try {
      const user = await UserModel.findById(finalData.createdByUserId);
      if (user && user.email) {
        await emailService.sendTicketCreated(user.email, user.firstName, data.serviceRequestNo);
      }
    } catch (emailErr) {
      console.error("Email Error (User):", emailErr.message);
    }

    // 2. Notify Technician (if auto-assigned)
    if (assignedUserId) {
      try {
        const staff = await StaffModel.findById(assignedUserId);
        if (staff) {
          // Notification
          const userAccount = await UserModel.findOne({ email: staff.email });
          if (userAccount) {
            await NotificationModel.create({
              recipient: userAccount._id,
              message: `New Ticket Assigned: ${data.serviceRequestNo}`,
              type: 'info',
              relatedId: data._id
            });
          }

          if (staff.email) {
            await emailService.sendTicketAssigned(staff.email, staff.name, data.serviceRequestNo, data.serviceRequestDescription);
          }
        }
      } catch (err) {
        console.error("Notification/Email Error (Tech):", err.message);
      }
    }
    else {

      try {
        const requestType = await ServiceRequestTypeModel.findById(formData.serviceRequestTypeId);
        if (requestType) {
          // Find HODs for this Dept
          const hods = await ServiceDeptPersonModel.find({
            serviceDeptId: requestType.serviceDeptId,
            isHODStaff: true,
            isActive: true
          }).populate('staffId'); // This gives us Staff details

          for (const hodRelation of hods) {
            const staff = hodRelation.staffId;
            if (staff && staff.email) {
              // Find User account for this Staff to send Notification
              const userAccount = await UserModel.findOne({ email: staff.email });
              if (userAccount) {
                await NotificationModel.create({
                  recipient: userAccount._id,
                  message: `New Pending Request: ${data.serviceRequestNo}`,
                  type: 'warning',
                  relatedId: data._id
                });
              }
            }
          }
        }
      } catch (err) {
        console.error("Notification Error (HOD):", err.message);
      }
    }

    return {
      error: false,
      data,
      message: assignedUserId
        ? "Request Created & Auto-Assigned"
        : "Request Created & Pending for HOD",
    };
  } catch (error) {
    return {
      error: true,
      message: error.message,
    };
  }
}

async function update(id, formData) {
  try {
    // Fetch old data to check for status changes
    const oldRequest = await ServiceRequestModel.findById(id).populate("serviceRequestStatusId");

    // Update
    const data = await ServiceRequestModel.findByIdAndUpdate(id, formData, {
      new: true,
    })
      .populate("serviceRequestStatusId")
      .populate("assignedToUserId")
      .populate("createdByUserId");

    // 🔔 NOTIFICATIONS & EMAILS ON STATUS CHANGE
    if (oldRequest && data) {
      const oldStatus = oldRequest.serviceRequestStatusId?.serviceRequestStatusSystemName;
      const newStatus = data.serviceRequestStatusId?.serviceRequestStatusSystemName;

      // 1. Assigned Notification
      if (oldStatus !== "ASSIGNED" && newStatus === "ASSIGNED" && data.assignedToUserId) {
        try {
          const tech = data.assignedToUserId; // populated Staff

          // Notify Tech (Find User account via email)
          if (tech && tech.email) {
            const userAccount = await UserModel.findOne({ email: tech.email });
            if (userAccount) {
              await NotificationModel.create({
                recipient: userAccount._id,
                message: `Ticket Assigned: ${data.serviceRequestNo}`,
                type: 'info',
                relatedId: data._id
              });
            }
            await emailService.sendTicketAssigned(tech.email, tech.name, data.serviceRequestNo, data.serviceRequestDescription);
          }

        } catch (err) { console.error("Notification/Email Error (Assign):", err.message); }
      }

      // 2. Status Update Notification (Resolved/Closed/etc) -> Notify Creator (User)
      if (oldStatus !== newStatus) {
        try {
          const user = data.createdByUserId; // populated User
          if (user) {
            await NotificationModel.create({
              recipient: user._id,
              message: `Request ${data.serviceRequestNo} status updated to ${newStatus}`,
              type: 'success', // or dynamic based on status
              relatedId: data._id
            });
          }

          if (user && user.email && (newStatus === "RESOLVED" || newStatus === "CLOSED" || newStatus === "REJECTED")) {
            const techName = data.assignedToUserId ? data.assignedToUserId.name : "System";
            await emailService.sendStatusUpdate(user.email, user.firstName, data.serviceRequestNo, newStatus, techName);
          }
        } catch (err) { console.error("Notification/Email Error (Status):", err.message); }
      }
    }

    return {
      error: false,
      data,
      message: "Update ServiceRequest",
    };
  } catch (error) {
    return {
      error: true,
      message: error.message,
    };
  }
}

async function deleteById(id) {
  try {
    const data = await ServiceRequestModel.findByIdAndDelete(id);
    return {
      error: false,
      data,
      message: "Delete ServiceRequest",
    };
  } catch (error) {
    return {
      error: true,
      message: error.message,
    };
  }
}

async function deleteAll() {
  try {
    const result = await ServiceRequestModel.deleteMany({});
    return {
      error: false,
      data: result,
      message: `Deleted all ${result.deletedCount} service requests`,
    };
  } catch (error) {
    return {
      error: true,
      message: error.message,
    };
  }
}

async function getStats(user) {
  try {
    const roles = {
      HOD: "Hod",
      TECH: "Technician",
      USER: "User"
    };

    let filter = {};

    // 1. If Technician, only show assigned requests
    if (user.role === roles.TECH) {
      filter.assignedToUserId = user.userId; // userId from token
    }
    // 2. If User, only show created requests
    else if (user.role === roles.USER) {
      filter.userId = user.userId; // userId from token
    }

    const statusMap = await ServiceRequestStatusModel.find({});
    const getId = (name) => {
      const s = statusMap.find(s => s.serviceRequestStatusSystemName === name);
      return s?._id;
    };


    const [total, pending, assigned, inProgress, resolved, closed, rejected] = await Promise.all([
      ServiceRequestModel.countDocuments(filter),
      ServiceRequestModel.countDocuments({ ...filter, serviceRequestStatusId: getId("PENDING") }),
      ServiceRequestModel.countDocuments({ ...filter, serviceRequestStatusId: getId("ASSIGNED") }),
      ServiceRequestModel.countDocuments({ ...filter, serviceRequestStatusId: getId("IN_PROGRESS") }),
      ServiceRequestModel.countDocuments({ ...filter, serviceRequestStatusId: getId("RESOLVED") }),
      ServiceRequestModel.countDocuments({ ...filter, serviceRequestStatusId: getId("CLOSED") }),
      ServiceRequestModel.countDocuments({ ...filter, serviceRequestStatusId: getId("REJECTED") })
    ]);


    return {
      error: false,
      data: {
        total,
        pending,
        assigned,
        inProgress,
        resolved,
        closed,
        rejected
      },
      message: "Dashboard Stats Fetched"
    };

  } catch (error) {
    return {
      error: true,
      message: error.message
    };
  }
}

module.exports = {
  getAll,
  getById,
  insert,
  update,
  deleteById,
  deleteAll,
  getStats
};
