import type { RoleSlug } from "@/lib/types";

describe("KurangApa domain setup", () => {
  it("supports the 7 planned roles", () => {
    const roles: RoleSlug[] = [
      "data-analyst",
      "frontend-developer",
      "backend-developer",
      "fullstack-developer",
      "ui-ux-designer",
      "qa-engineer",
      "product-manager",
    ];
    expect(roles).toHaveLength(7);
  });
});
