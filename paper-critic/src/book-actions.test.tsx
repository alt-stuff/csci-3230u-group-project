import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import BookActions from "./components/book-actions/book-actions";
import useFavorites from "./hooks/useFavorites";
import useCurrentlyReading from "./hooks/useCurrentlyReading";
import useCompleted from "./hooks/useCompleted";
import useWantToRead from "./hooks/useWantToRead";

function BookActionsForTest({ onRate = () => {} }: { onRate?: (rating: number) => void }) {
  const isbn = "9780142410349";
  const { favorites, toggleFavorite } = useFavorites();
  const { currentlyReading, toggleCurrentlyReading } = useCurrentlyReading();
  const { completed, toggleCompleted } = useCompleted();
  const { wantToRead, toggleWantToRead } = useWantToRead();

  return (
    <BookActions
      isFavorite={favorites.includes(isbn)}
      onToggleFavorite={() => toggleFavorite(isbn)}
      isCurrentlyReading={currentlyReading.includes(isbn)}
      onToggleCurrentlyReading={() => toggleCurrentlyReading(isbn)}
      isCompleted={completed.includes(isbn)}
      onToggleCompleted={() => toggleCompleted(isbn)}
      isWantToRead={wantToRead.includes(isbn)}  
      onToggleWantToRead={() => toggleWantToRead(isbn)}
      onRate={onRate}
    />
  );
}

afterEach(() => {
  cleanup();
  localStorage.clear();
});

test("clicking Add to Favorites saves the book to Favorites", async () => {
  // Arrange
  const user = userEvent.setup();
  render(<BookActionsForTest />);

  // Act
  await user.click(screen.getByRole("button", { name: "Add to Favorites" }));

  // Assert
  expect(screen.getByRole("button", { name: "Saved to Favorites" })).toBeTruthy();
});

test("clicking Mark as Currently Reading changes the button label", async () => {
  const user = userEvent.setup();
  render(<BookActionsForTest />);

  await user.click(
    screen.getByRole("button", { name: "Mark as Currently Reading" })
  );

  expect(screen.getByRole("button", { name: "Currently Reading" })).toBeTruthy();
});

test("clicking Mark as Completed changes the button label", async () => {
  const user = userEvent.setup();
  render(<BookActionsForTest />);

  await user.click(screen.getByRole("button", { name: "Mark as Completed" }));

  expect(screen.getByRole("button", { name: "Completed" })).toBeTruthy();
});

test("clicking Want to Read saves the book to the shelf", async () => {
  const user = userEvent.setup();
  render(<BookActionsForTest />);

  await user.click(screen.getByRole("button", { name: "Want to Read" }));

  expect(
    screen.getByRole("button", { name: "Saved to Want to Read" })
  ).toBeTruthy();
});

test("clicking a star reports that rating", async () => {
  const user = userEvent.setup();
  const onRate = vi.fn();
  render(<BookActionsForTest onRate={onRate} />);

  await user.click(screen.getByRole("radio", { name: "4 stars" }));

  expect(onRate).toHaveBeenCalledWith(4);
});
