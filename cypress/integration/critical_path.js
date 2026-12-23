context("Task critical path", () => {
	const openCriticalTask = () => {
		const fixture = Cypress.env("criticalPath");
		cy.login(fixture.user, fixture.password);
		cy.openDesk();
		cy.window().then(({ frappe }) => frappe.set_route("Form", "Task", fixture.critical[0]));
	};

	before(() => {
		cy.task("criticalPathFixture", "seed_critical_path", { timeout: 180000 }).then(
			(fixture) => {
				Cypress.env("criticalPath", fixture);
			}
		);
	});

	after(() => {
		cy.task("criticalPathFixture", "cleanup_critical_path", { timeout: 180000 });
	});

	it("shows dates, dependencies and accounting fields in their Task tabs", () => {
		openCriticalTask();

		const fields = {
			exp_start_date: "custom_timeline",
			act_start_date: "custom_timeline",
			depends_on: "custom_dependencies",
			custom_relations: "custom_dependencies",
			custom_account_table: "custom_accounting_data",
		};
		for (const [field, tab] of Object.entries(fields)) {
			cy.get(`.frappe-control[data-fieldname="${field}"]`, { timeout: 15000 })
				.closest('[role="tabpanel"]')
				.should("have.attr", "id", `task-${tab}`);
		}
	});

	it("keeps the review date under More Info with optional Git fields", () => {
		openCriticalTask();
		if (Cypress.env("withoutGit")) {
			cy.window()
				.its("cur_frm.meta.fields")
				.should((fields) => {
					expect(fields.map((field) => field.fieldname)).not.to.include(
						"custom_gitlab_tab"
					);
				});
		}
		cy.get('.frappe-control[data-fieldname="review_date"]', { timeout: 15000 })
			.closest('[role="tabpanel"]')
			.should("have.attr", "id", "task-custom_more_info");
	});

	it("highlights the critical chain only after the toolbar checkbox is turned on", () => {
		const fixture = Cypress.env("criticalPath");
		const storageKey = `${fixture.user}:tree:critical-path`;
		cy.login(fixture.user, fixture.password);
		cy.visit(`/app/tree/Task?project=${encodeURIComponent(fixture.project)}`, {
			onBeforeLoad(win) {
				win.localStorage.setItem(storageKey, "0");
			},
		});
		cy.window().its("frappe.csrf_token").should("be.a", "string").and("not.eq", "None");
		cy.get("#tree-gantt-critical-path", { timeout: 120000 })
			.should("exist")
			.and("not.be.checked");
		cy.get(".tree-gantt-critical-mark").should("not.exist");
		cy.get(".tree-gantt-critical-ring").should("not.exist");
		cy.get(".tree-gantt-bar--critical").should("not.exist");
		cy.get(".tree-gantt-row--critical").should("not.exist");

		cy.get("#tree-gantt-critical-path").check({ force: true });

		for (const task of fixture.critical) {
			cy.get(`.bar-wrapper[data-id="${task}"] rect.tree-gantt-critical-ring`, {
				timeout: 30000,
			}).should("exist");
			cy.get(`.bar-wrapper[data-id="${task}"]`).should(
				"not.have.class",
				"tree-gantt-bar--critical"
			);
		}
		cy.get(`.bar-wrapper[data-id="${fixture.slack}"] rect.tree-gantt-critical-ring`).should(
			"not.exist"
		);
		cy.contains(".tree-gantt-subject", "Cypress critical start")
			.find(".tree-gantt-critical-mark")
			.should("have.attr", "title", "Critical path")
			.and("have.attr", "aria-label", "Critical path");
		cy.contains(".tree-gantt-subject", "Cypress critical end")
			.find(".tree-gantt-critical-mark")
			.should("exist");
		cy.contains(".tree-gantt-subject", "Cypress critical slack")
			.find(".tree-gantt-critical-mark")
			.should("not.exist");
		cy.get(".tree-gantt-subject-text[title='Critical path']").should("not.exist");
		cy.get(".tree-gantt-bar--critical").should("not.exist");
		cy.get(".ag-row.tree-gantt-row--critical").should("not.exist");
	});
});
