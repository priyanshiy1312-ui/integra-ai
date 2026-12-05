# Issue #8: Meeting session vacancy verification

Manual verification checklist for `call.session_participant_left`.

| Scenario | Expected result |
| --- | --- |
| Two human participants and the AI agent are connected; one human leaves | Call remains active |
| Final human leaves while the AI agent remains connected | Call is ended |
| AI agent leaves while a human remains connected | Call remains active |
| Duplicate participant-left webhook | Re-check current participants; ending an already-ended call must not change meeting state incorrectly |
| A participant reconnects before the current participant query | Call remains active |
| An older participant-left event arrives after a newer join | Current participant state wins; call remains active |
| Stream participant query fails | Call is not ended |
| Stream returns an invalid participant count | Call is not ended |
| `call.session_ended` arrives more than once | Only an active meeting transitions to processing |

The participant-left webhook dispatches a background Inngest function. After a 2-second reconnect window, that function checks that the meeting is active and queries Stream's current participant count. The agent's connected sessions are excluded from the total to determine whether human participants remain. This avoids keeping the webhook request open for an artificial delay.

A reconnect reflected in Stream's participant query after the reconnect window is detected. However, a reconnect occurring after that query may race with call termination.

Stream's participant query returns the total connected participant count independently of the participant filter. See the [Stream Query Call Participants documentation](https://getstream.io/video/docs/api/calls/).

The `call.session_ended` webhook remains the authoritative transition to `processing`.

These scenarios are documented for manual verification; they have not been executed as automated tests.
