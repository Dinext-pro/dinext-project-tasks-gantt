"""Default navigation and personal lists contributed to Dinext."""

CARDS = (
	{
		"section": "Project Management",
		"element_type": "Report",
		"target": "Task Epic Burndown",
		"label": "Task Burndown",
		"description": "Burndown chart for project task progress.",
		"icon": "chart",
	},
)

SECTIONS = ({"section": "Project Management", "list_limit": 8, "card_columns": 4},)


def provide():
	return {
		"priority": 30,
		"sources": {"Dinext": {"items": CARDS, "sections": SECTIONS}},
	}
