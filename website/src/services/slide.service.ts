import {
  useMutation,
  useQuery,
  type UseMutationOptions,
  type UseMutationResult,
  type UseQueryOptions,
  type UseQueryResult,
} from "@tanstack/react-query";
import { axiosInstance } from "../api/axios.instance";
import { API_ENDPOINTS } from "../api/endpoints";
import type {
  SlideDensity,
  SlideLanguage,
} from "../types/dtos/generate-slides.dto";
import type { Slide, SlideDeck, SlideDeckListItem } from "../types/models/slide-deck.model";

export interface SaveCompleteSlideDeckPayload {
  subjectId?: string;
  chapterId?: string;
  title: string;
  numSlides: number;
  density: SlideDensity;
  language: SlideLanguage;
  slides: Slide[];
}

/** POST `/slide-decks/save` — persist a reviewed deck for the current teacher. */
export async function postSaveSlideDeck(
  body: SaveCompleteSlideDeckPayload,
): Promise<SlideDeck> {
  return axiosInstance.post(
    API_ENDPOINTS.SLIDE_DECKS.SAVE,
    body,
  ) as unknown as Promise<SlideDeck>;
}

export function useSaveSlideDeckMutation(
  options?: Omit<
    UseMutationOptions<SlideDeck, Error, SaveCompleteSlideDeckPayload>,
    "mutationFn"
  >,
): UseMutationResult<SlideDeck, Error, SaveCompleteSlideDeckPayload> {
  return useMutation({
    mutationFn: postSaveSlideDeck,
    ...options,
  });
}

/** GET `/slide-decks` — decks owned by the current teacher. */
export async function getSlideDecks(): Promise<SlideDeckListItem[]> {
  return axiosInstance.get(
    API_ENDPOINTS.SLIDE_DECKS.BASE,
  ) as unknown as Promise<SlideDeckListItem[]>;
}

export function useSlideDecksQuery(
  options?: Omit<
    UseQueryOptions<SlideDeckListItem[], Error>,
    "queryKey" | "queryFn"
  >,
): UseQueryResult<SlideDeckListItem[], Error> {
  return useQuery({
    queryKey: ["slide-decks"],
    queryFn: getSlideDecks,
    ...options,
  });
}

/** GET `/slide-decks/:id` — a single deck with its slides. */
export async function getSlideDeckById(id: string): Promise<SlideDeck> {
  return axiosInstance.get(
    API_ENDPOINTS.SLIDE_DECKS.BY_ID(id),
  ) as unknown as Promise<SlideDeck>;
}

export function useSlideDeckByIdQuery(
  id: string,
  options?: Omit<UseQueryOptions<SlideDeck, Error>, "queryKey" | "queryFn">,
): UseQueryResult<SlideDeck, Error> {
  return useQuery({
    queryKey: ["slide-deck", id],
    queryFn: () => getSlideDeckById(id),
    enabled: !!id,
    ...options,
  });
}
