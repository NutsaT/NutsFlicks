import re
from fuzzywuzzy import fuzz

COMMON_WORDS = {"the", "a", "an", "of", "on", "in", "at", "and", "to", "for", "by", "with"}

EXCEPTION_TITLES = {"up", "it", "no", "her"}

def extract_significant_words(text):
    words = re.findall(r"\b\w+\b", text.lower())
    if len(words) == 1 and words[0] in EXCEPTION_TITLES:
        return words
    return [word for word in words if word not in COMMON_WORDS]

def remove_leading_article(title):
    words = title.split()
    return " ".join(words[1:]) if words[0].lower() in COMMON_WORDS else title

def get_main_title(movie_title):
    return remove_leading_article(movie_title.split(":")[0].strip())

def fuzzy_match(title1, title2, threshold=85):
    return fuzz.token_sort_ratio(title1.lower(), title2.lower()) >= threshold

def find_matching_movie(user_input,movie_title):
    
    user_input = remove_leading_article(user_input)
    user_words = extract_significant_words(user_input)

    normalized_movie_title = remove_leading_article(movie_title)
    title_words = extract_significant_words(movie_title)
    main_title = get_main_title(movie_title)

    if (fuzzy_match(user_input, movie_title) or
        fuzzy_match(user_input, main_title) or
        fuzzy_match(user_input, normalized_movie_title)):
        return True

    common_word_count = sum(
        any(fuzzy_match(user_word, title_word, threshold=80) for title_word in title_words)
        for user_word in user_words
    )

    if common_word_count >= 2:
        return True

    return False 

