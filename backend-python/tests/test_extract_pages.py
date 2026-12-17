"""Native /extract-pdf page numbers on a generated text PDF (no OCR)."""

import fitz

import main


def _write_pdf(path, blank_pages: set[int] = frozenset()) -> None:
    doc = fitz.open()
    for number in range(1, 6):
        page = doc.new_page()
        if number not in blank_pages:
            page.insert_text((72, 72), f"Physical page {number} token-{number}")
    doc.save(path)
    doc.close()


def test_selected_pages_keep_physical_numbers(tmp_path):
    pdf = tmp_path / "sample.pdf"
    _write_pdf(pdf, blank_pages={2})

    # 0-based indices for physical pages 3 and 5.
    result = main.extract_pdf_pages(str(pdf), [2, 4])

    assert result["numPages"] == 5
    assert [page["page"] for page in result["pages"]] == [3, 5]
    assert "token-3" in result["pages"][0]["text"]
    assert "token-5" in result["pages"][1]["text"]
    assert "token-1" not in result["text"]
    assert result["text"] == "\n\n".join(page["text"] for page in result["pages"])


def test_blank_page_is_kept_with_empty_text(tmp_path):
    pdf = tmp_path / "sample.pdf"
    _write_pdf(pdf, blank_pages={2})

    result = main.extract_pdf_pages(str(pdf), None)

    assert [page["page"] for page in result["pages"]] == [1, 2, 3, 4, 5]
    assert result["pages"][1]["text"].strip() == ""


def test_page_number_metadata_key():
    assert main._physical_page_number({"metadata": {"page_number": 7}}) == 7
    assert main._physical_page_number({"metadata": {"page": 4}}) == 4
