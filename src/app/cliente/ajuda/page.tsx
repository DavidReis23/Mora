"use client";

import { useState, type FormEvent } from "react";

import {
  Search,
  ChevronDown,
  CircleHelp,
  Headset,
  Send,
  Info,
  CheckCircle2,
  X,
} from "lucide-react";

import { supportQuestions } from "@/constants/supportQuestions";
import FilterSelect from "@/components/properties/filters/FilterSelect";

import styles from "./page.module.css";

const categories = [
  "Todas",
  ...new Set(supportQuestions.map((item) => item.category)),
];

const supportSubjects = [
  "Problemas com a conta",
  "Problemas com imóveis",
  "Mensagens e notificações",
  "Segurança",
  "Sugestões de melhoria",
  "Outro assunto",
];

type FormErrors = {
  subject?: string;
  message?: string;
};

function normalizeText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export default function HelpPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Todas");

  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const [errors, setErrors] = useState<FormErrors>({});
  const [completed, setCompleted] = useState(false);

  const searchTerm = normalizeText(search.trim());

  const filteredQuestions = supportQuestions.filter((item) => {
    const matchesCategory = category === "Todas" || item.category === category;

    const content = normalizeText(
      `${item.question} ${item.answer} ${item.category}`,
    );

    return matchesCategory && content.includes(searchTerm);
  });

  function clearFilters() {
    setSearch("");
    setCategory("Todas");
  }

  function clearError(field: keyof FormErrors) {
    setErrors((previous) => ({
      ...previous,
      [field]: undefined,
    }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: FormErrors = {};

    const details = message.trim();

    if (!supportSubjects.includes(subject)) {
      nextErrors.subject = "Selecione um assunto.";
    }

    if (details.length < 10) {
      nextErrors.message =
        "Descreva sua solicitação com pelo menos 10 caracteres.";
    } else if (details.length > 1000) {
      nextErrors.message = "A mensagem deve ter no máximo 1000 caracteres.";
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setSubject("");
    setMessage("");
    setCompleted(true);
  }

  function resetForm() {
    setSubject("");
    setMessage("");
    setErrors({});
    setCompleted(false);
  }

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <header className={styles.heading}>
          <h1>Ajuda e suporte</h1>

          <p>
            Encontre respostas para suas dúvidas e orientações sobre o Mora.
          </p>
        </header>

        <section
          className={styles.searchSection}
          aria-labelledby="help-search-title"
        >
          <h2 id="help-search-title">Como podemos ajudar?</h2>

          <div className={styles.search}>
            <Search size={21} aria-hidden="true" />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Pesquise sua dúvida..."
              aria-label="Pesquisar perguntas frequentes"
              maxLength={120}
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Limpar pesquisa"
                title="Limpar pesquisa"
              >
                <X size={18} aria-hidden="true" />
              </button>
            )}
          </div>
        </section>

        <div className={styles.layout}>
          <section className={styles.card} aria-labelledby="faq-title">
            <div className={styles.cardHeading}>
              <CircleHelp size={23} aria-hidden="true" />

              <h2 id="faq-title">Perguntas frequentes</h2>
            </div>

            <div
              className={styles.categories}
              role="group"
              aria-label="Categorias de ajuda"
            >
              {categories.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`${styles.categoryButton} ${
                    category === item ? styles.active : ""
                  }`}
                  aria-pressed={category === item}
                  onClick={() => setCategory(item)}
                >
                  {item}
                </button>
              ))}
            </div>

            {searchTerm && (
              <p className={styles.resultCount} role="status">
                {filteredQuestions.length === 1
                  ? "1 pergunta encontrada"
                  : `${filteredQuestions.length} perguntas encontradas`}
              </p>
            )}

            {filteredQuestions.length > 0 ? (
              <div className={styles.questions}>
                {filteredQuestions.map((item) => (
                  <details key={item.id} className={styles.question}>
                    <summary>
                      <span>{item.question}</span>

                      <ChevronDown
                        size={18}
                        className={styles.chevron}
                        aria-hidden="true"
                      />
                    </summary>

                    <div className={styles.answer}>
                      <p>{item.answer}</p>
                    </div>
                  </details>
                ))}
              </div>
            ) : (
              <div className={styles.empty}>
                <Search size={32} strokeWidth={1.5} aria-hidden="true" />

                <strong>Nenhuma pergunta encontrada</strong>

                <p>Tente pesquisar outro termo ou categoria.</p>

                <button type="button" onClick={clearFilters}>
                  Limpar filtros
                </button>
              </div>
            )}
          </section>

          <section
            className={`${styles.card} ${styles.contactCard}`}
            aria-labelledby="contact-title"
          >
            <div className={styles.cardHeading}>
              <Headset size={23} aria-hidden="true" />

              <h2 id="contact-title">Fale com o suporte</h2>
            </div>

            {completed ? (
              <div className={styles.success} role="status">
                <span className={styles.successIcon}>
                  <CheckCircle2 size={34} aria-hidden="true" />
                </span>

                <h3>Formulário validado!</h3>

                <p>
                  Sua solicitação foi validada na demonstração. Nenhuma mensagem
                  real foi enviada ao suporte.
                </p>

                <button
                  type="button"
                  className={styles.submitButton}
                  onClick={resetForm}
                >
                  Nova solicitação
                </button>
              </div>
            ) : (
              <>
                <p className={styles.contactDescription}>
                  Não encontrou a resposta que procurava? Descreva sua dúvida ou
                  problema.
                </p>

                <form
                  className={styles.form}
                  onSubmit={handleSubmit}
                  noValidate
                >
                  <div className={styles.field}>
                    <FilterSelect
                      id="support-subject"
                      label="Assunto"
                      value={subject}
                      allLabel="Selecione um assunto"
                      options={supportSubjects.map((item) => ({
                        value: item,
                        label: item,
                      }))}
                      onChange={(value) => {
                        setSubject(value);
                        clearError("subject");
                      }}
                    />

                    {errors.subject && (
                      <span
                        id="support-subject-error"
                        className={styles.fieldError}
                        role="alert"
                      >
                        {errors.subject}
                      </span>
                    )}
                  </div>

                  <div className={styles.field}>
                    <label htmlFor="support-message">Mensagem</label>

                    <textarea
                      id="support-message"
                      value={message}
                      onChange={(event) => {
                        setMessage(event.target.value);
                        clearError("message");
                      }}
                      placeholder="Descreva como podemos ajudar..."
                      rows={6}
                      maxLength={1000}
                      required
                      aria-invalid={!!errors.message}
                      aria-describedby={`support-counter${
                        errors.message ? " support-message-error" : ""
                      }`}
                    />

                    <span id="support-counter" className={styles.counter}>
                      {message.length}/1000
                    </span>

                    {errors.message && (
                      <span
                        id="support-message-error"
                        className={styles.fieldError}
                        role="alert"
                      >
                        {errors.message}
                      </span>
                    )}
                  </div>

                  <div className={styles.notice}>
                    <Info size={17} aria-hidden="true" />

                    <p>
                      Modo demonstração. As solicitações ainda não são enviadas
                      ou armazenadas. Não inclua senhas ou dados bancários.
                    </p>
                  </div>

                  <button type="submit" className={styles.submitButton}>
                    <Send size={17} aria-hidden="true" />
                    Enviar solicitação
                  </button>
                </form>
              </>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
