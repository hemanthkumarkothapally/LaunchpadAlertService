const cds = require('@sap/cds');
const { executeHttpRequest } = require('@sap-cloud-sdk/http-client');
const { getDestination } = require('@sap-cloud-sdk/connectivity');
const { buildHeadersForDestination } = require("@sap-cloud-sdk/connectivity");
const NOTIFICATIONS_API_ENDPOINT = "/v2/NotificationType.svc/NotificationTypes";
module.exports = cds.service.impl(async function () {
    this.on('createNotificationType', async (req) => {
        const destination = await getDestination({
            destinationName: "SAP_Notifications"
        });
        const csrfHeaders = await buildHeadersForDestination(destination, {
            url: NOTIFICATIONS_API_ENDPOINT,
        });
        console.log("csrfHeaders", csrfHeaders)

        await executeHttpRequest(destination, {
            method: "POST",
            url: NOTIFICATIONS_API_ENDPOINT,
            data: {
                NotificationTypeKey: "plugins/NewApp",
                NotificationTypeVersion: "0.2",
                Templates: [
                    {
                        Language: "en",
                        TemplatePublic: "A new leave request needs ur attention!",
                        TemplateSensitive: "Leave Request by {{requester_email}} from {{from}} to {{to}}",
                        TemplateGrouped: "You have {{_group_count}} leave request(s) for approval",
                        TemplateLanguage: "Mustache",
                        Subtitle: "Leave Request",
                        Description: "Leave Request notification",
                    }
                ]
            },
            headers: csrfHeaders,
        });

        return "Notification type created successfully";
    });
    this.on("sendNotificationwithplugin", async (req) => {
        let alert = await cds.connect.to('notifications')
        console.log(alert)
        
        alert.notify({
            OriginId: "test",
            NotificationTypeKey: "NewApp",
            NotificationTypeVersion: "0.2",
            Priority: "Low",
            Properties: [
                {
                    Key: "requester_email",
                    Value: "john.doe@company.com",
                    Language: "en",
                    Type: "String"
                },
                {
                    Key: "from",
                    Value: "2026-03-10",
                    Language: "en",
                    Type: "String"
                },
                {
                    Key: "to",
                    Value: "2026-03-15",
                    Language: "en",
                    Type: "String"
                }
            ],
            Recipients: [
                {
                    "RecipientId": "hemanthkumarkothapally@gmail.com"
                }
            ]
        });
        return "success";
    });

});