import json
from pathlib import Path
from unittest import TestCase


class TestTaskFormLayout(TestCase):
	def setUp(self):
		fixture = Path(__file__).resolve().parents[1] / "fixtures" / "property_setter.json"
		orders = [
			row
			for row in json.loads(fixture.read_text(encoding="utf-8"))
			if row["doc_type"] == "Task" and row["property"] == "field_order"
		]
		self.assertEqual([row["name"] for row in orders], ["Task-main-field_order"])
		self.order = json.loads(orders[0]["value"])

	def test_fields_stay_in_their_tabs(self):
		self.assertEqual(len(self.order), len(set(self.order)))
		sections = (
			(
				"custom_timeline",
				"custom_dependencies",
				("exp_start_date", "exp_end_date", "act_start_date", "act_end_date"),
			),
			("custom_dependencies", "custom_accounting_data", ("depends_on", "custom_relations")),
			("custom_accounting_data", "custom_gitlab_tab", ("custom_account_table", "custom_business_area")),
		)
		for tab, next_tab, fields in sections:
			with self.subTest(tab=tab):
				start, end = self.order.index(tab), self.order.index(next_tab)
				for field in fields:
					self.assertIn(field, self.order[start + 1 : end])

	def test_more_info_has_an_explicit_position(self):
		# Without the Git app, its fields (including the fallback anchor) are absent.
		order = [field for field in self.order if not field.startswith("custom_git")]
		self.assertLess(order.index("custom_accounting_data"), order.index("custom_more_info"))
		self.assertLess(order.index("custom_more_info"), order.index("review_date"))
