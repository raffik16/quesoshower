---
title: Shows
# Each show is one file in this folder, e.g. content/shows/2027-01-club-name.md:
#
#   ---
#   venue: Club Name
#   city: Los Angeles, CA
#   address: 123 Main St, Los Angeles, CA 90012   # optional, helps Google show the event
#   starts: 2027-01-20T22:00:00-08:00             # date, time and the venue's UTC offset
#   ends: 2027-01-21T02:00:00-08:00               # optional
#   tickets: https://...                          # optional
#   title: Night Name                             # optional, the event's own name
#   ---
#
# Use `starts`, not `date`: a `date` in the future would hide the show until that day.
# Upcoming shows appear on the home page and are listed for search engines; past ones drop off on their own.
build:
  render: never
  list: always
cascade:
  build:
    render: never
    list: always
---
