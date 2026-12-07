"use client";

import { useState } from "react";
import { Bookshelf, type BookshelfBook } from "@/components/motion/bookshelf";
import { Switch } from "@/components/motion/switch";

const BOOKS: BookshelfBook[] = [
  { id: "walden", title: "Walden", author: "Henry David Thoreau", color: "#36494d", thickness: 38 },
  { id: "meditations", title: "Meditations", author: "Marcus Aurelius", color: "#253e5c", thickness: 34 },
  { id: "art-of-war", title: "The Art of War", author: "Sun Tzu", color: "#9d232c", thickness: 28 },
  { id: "middlemarch", title: "Middlemarch", author: "George Eliot", color: "#faf8ed", thickness: 52 },
  { id: "moby-dick", title: "Moby-Dick", author: "Herman Melville", color: "#253e5c", thickness: 48 },
  { id: "frankenstein", title: "Frankenstein", author: "Mary Shelley", color: "#36494d", thickness: 36 },
  { id: "the-prince", title: "The Prince", author: "Niccolò Machiavelli", color: "#fda26c", thickness: 30 },
  { id: "leaves-of-grass", title: "Leaves of Grass", author: "Walt Whitman", color: "#063f33", thickness: 42 },
  { id: "on-liberty", title: "On Liberty", author: "John Stuart Mill", color: "#36494d", thickness: 32 },
  { id: "the-odyssey", title: "The Odyssey", author: "Homer", color: "#9d232c", thickness: 46 },
];

export function BookshelfPreview() {
  const [sound, setSound] = useState(true);

  return (
    <div className="flex w-full flex-col items-center gap-3 p-6">
      <Bookshelf
        books={BOOKS}
        defaultValue="middlemarch"
        sound={sound}
        className="w-full"
      />
      <p className="text-xs text-muted-foreground">
        Click a book to pull it out. Arrow keys browse the shelf.
      </p>
      <Switch
        checked={sound}
        onCheckedChange={setSound}
        label="Sound"
        className="origin-center scale-[0.85] [&_label]:text-sm"
      />
    </div>
  );
}
