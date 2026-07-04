## To create a new template

First create the event-payload interface in [templates\types\event-payload.ts](templates\types\event-payload.ts)

Example:

```ts
export interface NewEventPayload {
  name: string;
}
```

Then add the Event to the [NotificationEvent](types\notification-event.ts) enum

Example:

```ts
export enum NotificationEvent {
  // ... other enum values are here

  NewEvent = 'NEW_EVENT',
}
```

Then create an entry in the [render-manager](templates/render-manager.ts)

Examaple:

```ts
export const renderFunctionManager: RenderFunctionManager = {
  [NotificationEvent.NewEvent]: async (payload: NewEventPayload) => {
    const html = await readHtmlEmailTemplate('event-html');
    return {
      subject: 'Subject',
      html: compileTemplate(html, payload), // if it's for email,
      text: 'content', // for email fallback,
      sms: 'content', // for sms,
      push: 'content', // for push,
    };
  },
};
```

Then add the type to the [TemplatePayload](templates/types/template-payload.ts) type (this is for user events)

Example:

```ts
import {
  WelcomePayload
  // ... Other payloads are here
  NewEventPayload // <--- this is yours
} from './event-payload'
import { ActivityEvent } from '../../types/notification-event'

export type TemplatePayload =
  | ({ event: ActivityEvent.Welcome } & WelcomePayload)
  | ({ event: ActivityEvent.NewEvent } & NewEventPayload) // <--- this is yours
```
