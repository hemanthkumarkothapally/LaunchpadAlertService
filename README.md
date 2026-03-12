# CAP Launchpad Notification Service

## Overview

This project is built using the **SAP Cloud Application Programming Model (CAP)** and demonstrates how to send **push notifications to SAP BTP Launchpad / SAP Build Work Zone** using the **CAP Notifications plugin (`@cap-js/notifications`)**.

The application exposes an **OData service** that triggers notifications which are delivered to users in the **Launchpad notification center**.

---

## Features

* Send push notifications from a **CAP backend**
* Integration with **SAP Build Work Zone / Launchpad**
* Simple **OData endpoint** for triggering notifications
* Uses the **CAP Notifications plugin**
* Supports **SAP HANA in production** and **SQLite in development**

---

## Technologies Used

* SAP Cloud Application Programming Model (CAP)
* Node.js
* SAP BTP
* SAP Build Work Zone / Launchpad
* SAP HANA Database
* OData V4

---

# Using `@cap-js/notifications` Plugin in CAP

## 1. Install the Plugin

Install the CAP notifications plugin in your project:

```bash
npm install @cap-js/notifications
```

---

## 2. Create Destination in SAP BTP

You must create a **destination** in the **SAP BTP Destination Service**.

**Destination Name**

```
SAP_Notifications
```

This destination should contain the **SAP Build Work Zone / Launchpad notification credentials**.

### Example Destination Configuration

| Property       | Value                          |
| -------------- | ------------------------------ |
| Name           | SAP_Notifications              |
| Type           | HTTP                           |
| Authentication | OAuth2ClientCredentials        |
| URL            | Launchpad Notification API URL |

---

## 3. Configure `package.json`

Add the notifications configuration under `cds.requires`.

```json
"cds": {
  "requires": {
    "notifications": {
      "[development]": {
        "kind": "notify-to-console"
      },
      "[production]": {
        "destination": "SAP_Notifications",
        "kind": "notify-to-rest"
      },
      "prefix": "",
      "types": "notification-types.json",
      "outbox": true
    },
    "kinds": {
      "notify-to-console": {
        "impl": "@cap-js/notifications/srv/notifyToConsole"
      },
      "notify-to-rest": {
        "impl": "@cap-js/notifications/srv/notifyToRest"
      }
    }
  }
}
```

---

## 4. Notification Types Configuration

Create a file in the project root:

```
notification-types.json
```

### Example

```json
{
  "incidentCreated": {
    "title": "New Incident Created",
    "description": "A new incident has been reported"
  }
}
```

This file defines **notification templates**.

---

## 5. Example CAP Service

Example service handler to send a notification:

```javascript
const cds = require('@sap/cds');

module.exports = cds.service.impl(async function () {

  const notifications = await cds.connect.to('notifications');

  this.on('sendnotification', async (req) => {

    await notifications.notify({
      recipients: [req.user.id],
      title: "New Incident",
      description: "Incident created successfully"
    });

    return { message: "Notification sent" };

  });

});
```

---

## 6. Development vs Production Behavior

### Development Mode

Notifications will be **printed in the console**.

Example:

```
[Notification]
Title: New Incident
Description: Incident created successfully
Recipient: user
```

No external API call is made.

---

### Production Mode

In production, CAP will:

1. Read the destination **SAP_Notifications**
2. Call the **Launchpad Notification REST API**
3. Send the notification to **SAP Build Work Zone**

---

## 7. Transactional Outbox

Because the configuration enables:

```json
"outbox": true
```

Notifications are stored in an **outbox table** and processed asynchronously.

This provides:

* Reliability
* Scalability
* Automatic retry mechanism

---

## 8. Notification Flow

```
CAP Service
     │
     │ notify()
     ▼
CAP Notifications Plugin
     │
     ├─ Development → Console Log
     │
     └─ Production → Destination (SAP_Notifications)
                        │
                        ▼
                SAP Build Work Zone
                        │
                        ▼
                Launchpad Notification
```

---

## Author

Hemanth Kumar

---

## License

This project is created for **learning and demonstration purposes**.
# LaunchpadAlertService
