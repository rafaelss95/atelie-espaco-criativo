import { describe, expect, test } from "vitest";
import type { CommandOutput, CommandRunner } from "#source/checks/commit-range.ts";
import {
  commandOutputFromError,
  commitRangeProblems,
  gitCommandRunner,
} from "#source/checks/commit-range.ts";
import { numberFour, numberThree, numberTwo } from "#source/numbers.ts";

describe("commit range", () => {
  test("accepts an empty log and reports invalid subjects", () => {
    expect(commitRangeProblems(runner({ status: 0, stdout: "\n" }))).toEqual([]);
    expect(commitRangeProblems(runner({ status: 0, stdout: "feat: add a change\n\n" }))).toEqual(
      [],
    );
    expect(
      commitRangeProblems(
        runner({ status: 0, stdout: "feat: add a change\nchore: tidy\nwip: tidy\n" }),
      ),
    ).toEqual(["Commits that are not Conventional Commits:", "chore: tidy", "wip: tidy"]);
  });

  test("reports a failed git read", () => {
    expect(commitRangeProblems(runner({ status: 1, stdout: "" }))).toEqual([
      "Could not read commits from origin/main to HEAD.",
    ]);
  });

  test("reads command failures without treating them as success", () => {
    expect(commandOutputFromError("missing")).toEqual({ status: 1, stdout: "" });
    expect(commandOutputFromError(null)).toEqual({ status: 1, stdout: "" });
    expect(commandOutputFromError({})).toEqual({ status: 1, stdout: "" });
    expect(commandOutputFromError({ status: numberTwo, stdout: "partial" })).toEqual({
      status: numberTwo,
      stdout: "partial",
    });
    expect(commandOutputFromError({ status: "bad", stdout: numberFour })).toEqual({
      status: 1,
      stdout: "",
    });
    const parent = { status: numberThree, stdout: "from-parent" };
    const child: object = Object.create(parent);
    expect(commandOutputFromError(child)).toEqual({ status: 1, stdout: "" });
  });

  test("runs git", () => {
    expect(gitCommandRunner([]).status).toBe(1);
    expect(gitCommandRunner(["git", "--version"]).status).toBe(0);
    expect(gitCommandRunner(["git", "log", "not-a-real-ref"]).status).not.toBe(0);
    expect(commitRangeProblems(gitCommandRunner)).toEqual([]);
  });
});

function runner(output: CommandOutput): CommandRunner {
  return () => output;
}
