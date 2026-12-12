# Automatic course review requests — retired

The monthly Firebase scheduled email worker `sendCourseReviewRequestEmails` was retired from the Falowen Admin repository in December 2026. Its source, registration patch and deployment hooks are removed. The automatic worker previously scanned classes, sessions and students on the first day of each month at 10:00 AM Africa/Accra.

This does not remove public review links, existing reviews, manual communications or historical Firestore delivery records. Existing `courseReviewRequestSends` documents are left unchanged.

Production retirement must be verified separately: if the deployed Firebase function or corresponding Cloud Scheduler job still exists, remove that specific resource. The absence of repository source alone is not proof that a deployed job has stopped.
