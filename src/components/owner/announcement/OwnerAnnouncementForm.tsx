"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  CircleDollarSign,
  Images,
  MapPin,
  SlidersHorizontal,
  UserRound,
  House,
  type LucideIcon,
} from "lucide-react";

import styles from "./OwnerAnnouncementForm.module.css";

type PropertyCategory =
  | "house"
  | "apartment"
  | "land"
  | "farm"
  | "commercial"
  | "eventSpace"
  | "other";

type ListingPurpose = "sale" | "rent" | "seasonal";

interface FormSectionProps {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  children: ReactNode;
}

interface PhotoPreview {
  id: string;
  file: File;
  previewUrl: string;
}

const MAX_PHOTOS = 12;
const MAX_FILE_SIZE = 10 * 1024 * 1024;

const categories: {
  value: PropertyCategory;
  label: string;
}[] = [
  { value: "house", label: "Casa" },
  { value: "apartment", label: "Apartamento" },
  { value: "land", label: "Terreno" },
  { value: "farm", label: "Chácara / sítio" },
  { value: "commercial", label: "Comercial" },
  { value: "eventSpace", label: "Espaço para eventos" },
  { value: "other", label: "Outro" },
];

const purposes: { value: ListingPurpose; label: string }[] = [
  { value: "sale", label: "Venda" },
  { value: "rent", label: "Aluguel mensal" },
  { value: "seasonal", label: "Aluguel por diária ou temporada" },
];

function FormSection({
  id,
  title,
  description,
  icon: Icon,
  children,
}: FormSectionProps) {
  return (
    <section className={styles.section} id={id}>
      <div className={styles.sectionHead}>
        <span className={styles.sectionIcon} aria-hidden="true">
          <Icon size={19} strokeWidth={1.8} />
        </span>

        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
      </div>

      {children}
    </section>
  );
}

function PhotoUploadField() {
  const [photos, setPhotos] = useState<PhotoPreview[]>([]);
  const [message, setMessage] = useState("");
  const photosRef = useRef<PhotoPreview[]>([]);

  useEffect(() => {
    return () => {
      photosRef.current.forEach((photo) => {
        URL.revokeObjectURL(photo.previewUrl);
      });
    };
  }, []);

  function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const selectedFiles = Array.from(event.currentTarget.files ?? []);
    const remainingSlots = MAX_PHOTOS - photosRef.current.length;

    const validFiles = selectedFiles.filter((file) => {
      const validType = [
        "image/png",
        "image/jpeg",
        "image/webp",
      ].includes(file.type);

      return validType && file.size <= MAX_FILE_SIZE;
    });

    const filesToAdd = validFiles.slice(0, remainingSlots);
    const newPhotos = filesToAdd.map((file) => {
      const previewUrl = URL.createObjectURL(file);

      return {
        id: previewUrl,
        file,
        previewUrl,
      };
    });

    const nextPhotos = [...photosRef.current, ...newPhotos];

    photosRef.current = nextPhotos;
    setPhotos(nextPhotos);

    const messages: string[] = [];

    if (validFiles.length < selectedFiles.length) {
      messages.push(
        "Algumas imagens foram ignoradas. Use PNG, JPG ou WEBP de até 10 MB.",
      );
    }

    if (validFiles.length > remainingSlots) {
      messages.push(`O limite é de ${MAX_PHOTOS} fotos.`);
    }

    setMessage(messages.join(" "));
    event.currentTarget.value = "";
  }

  function removePhoto(photoId: string) {
    const removedPhoto = photosRef.current.find(
      (photo) => photo.id === photoId,
    );

    if (removedPhoto) {
      URL.revokeObjectURL(removedPhoto.previewUrl);
    }

    const nextPhotos = photosRef.current.filter(
      (photo) => photo.id !== photoId,
    );

    photosRef.current = nextPhotos;
    setPhotos(nextPhotos);
    setMessage("");
  }

  return (
    <div>
      <label className={styles.photoDrop} htmlFor="photos">
        <Images size={27} aria-hidden="true" />
        <strong>Adicionar fotos do imóvel</strong>
        <small>
          PNG, JPG ou WEBP · até 10 MB por foto · você pode selecionar várias
        </small>
        <input
          className={styles.fileInput}
          id="photos"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          multiple
          onChange={handlePhotoChange}
        />
      </label>

      <p className={styles.help}>
        Você pode adicionar até 12 fotos do imóvel.
      </p>

      {photos.length > 0 && (
        <p className={styles.photoCount} aria-live="polite">
          {photos.length} de {MAX_PHOTOS} fotos selecionadas
        </p>
      )}

      {message && (
        <p className={styles.photoMessage} role="status">
          {message}
        </p>
      )}

      {photos.length > 0 && (
        <div className={styles.photoList}>
          {photos.map((photo, index) => (
            <div className={styles.photoItem} key={photo.id}>
              <img
                src={photo.previewUrl}
                alt={`Prévia da foto ${index + 1}: ${photo.file.name}`}
              />
              <button
                type="button"
                onClick={() => removePhoto(photo.id)}
                aria-label={`Remover foto ${index + 1}`}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function OwnerAnnouncementForm() {
  const [category, setCategory] = useState<PropertyCategory | "">("");
  const [purpose, setPurpose] = useState<ListingPurpose | "">("");
  const [useProfileContact, setUseProfileContact] = useState(true);
  const [feedback, setFeedback] = useState("");
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  function showFeedback(message: string) {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    setFeedback(message);
    timeoutRef.current = setTimeout(() => setFeedback(""), 3500);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    showFeedback("Dados preenchidos. A etapa de revisão será conectada depois.");
  }

  const priceLabel =
    purpose === "sale"
      ? "Valor de venda (R$)"
      : purpose === "rent"
        ? "Valor do aluguel mensal (R$)"
        : purpose === "seasonal"
          ? "Valor da diária ou período (R$)"
          : "Valor anunciado (R$)";

  return (
    <div className={styles.formRoot}>
      <div className={styles.layout}>
        <form className={styles.form} onSubmit={handleSubmit}>
          <FormSection
            id="dados"
            title="Dados do imóvel"
            description="Conte o essencial para as pessoas encontrarem seu anúncio."
            icon={House}
          >
            <div className={styles.grid}>
              <label className={styles.field}>
                <span>
                  Título do anúncio <em>*</em>
                </span>
                <input
                  name="title"
                  placeholder="Ex.: Casa espaçosa no Centro de Tauá"
                  required
                />
              </label>

              <label className={styles.field}>
                <span>
                  Tipo de imóvel <em>*</em>
                </span>
                <select
                  value={category}
                  onChange={(event) =>
                    setCategory(event.target.value as PropertyCategory | "")
                  }
                  required
                >
                  <option value="" disabled hidden>
                    Selecione o tipo
                  </option>
                  {categories.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>

              <fieldset className={`${styles.field} ${styles.full}`}>
                <legend>
                  O que você pretende? <em>*</em>
                </legend>
                <div className={styles.choiceRow}>
                  {purposes.map((item, index) => (
                    <label className={styles.choice} key={item.value}>
                      <input
                        type="radio"
                        name="purpose"
                        value={item.value}
                        checked={purpose === item.value}
                        onChange={() => setPurpose(item.value)}
                        required={index === 0}
                      />
                      <span>{item.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <label className={`${styles.field} ${styles.full}`}>
                <span>
                  Descrição do imóvel <em>*</em>
                </span>
                <textarea
                  name="description"
                  placeholder="Descreva os principais detalhes, diferenciais e condições do imóvel."
                  required
                />
                <small className={styles.help}>
                  Uma boa descrição ajuda a pessoa a entender se o imóvel combina
                  com ela.
                </small>
              </label>
            </div>
          </FormSection>

          <FormSection
            id="localizacao"
            title="Localização"
            description="Informe onde o imóvel está. O endereço completo pode ficar oculto no anúncio."
            icon={MapPin}
          >
            <div className={`${styles.grid} ${styles.threeColumns}`}>
              <label className={styles.field}>
                <span>CEP</span>
                <input name="cep" inputMode="numeric" placeholder="00000-000" />
              </label>

              <label className={styles.field}>
                <span>
                  Cidade <em>*</em>
                </span>
                <input name="city" placeholder="Ex.: Tauá" required />
              </label>

              <label className={styles.field}>
                <span>
                  Estado <em>*</em>
                </span>
                <select name="state" defaultValue="" required>
                  <option value="">UF</option>
                  <option>CE</option>
                  <option>PI</option>
                  <option>PE</option>
                  <option>RN</option>
                  <option>Outro</option>
                </select>
              </label>

              <label className={styles.field}>
                <span>
                  Bairro <em>*</em>
                </span>
                <input name="district" placeholder="Informe o bairro" required />
              </label>

              <label className={styles.field}>
                <span>Rua / avenida</span>
                <input name="street" placeholder="Nome da rua ou avenida" />
              </label>

              <label className={styles.field}>
                <span>Número</span>
                <input name="number" placeholder="Número" />
              </label>

              <label className={`${styles.field} ${styles.full}`}>
                <span>Complemento</span>
                <input
                  name="complement"
                  placeholder="Casa, bloco ou referência (opcional)"
                />
              </label>

              <label className={`${styles.checkbox} ${styles.full}`}>
                <input type="checkbox" name="hideFullAddress" defaultChecked />
                Mostrar apenas bairro e cidade no anúncio
              </label>
            </div>
          </FormSection>

          <FormSection
            id="caracteristicas"
            title="Características"
            description="Adicione detalhes que ajudam a descrever o espaço."
            icon={SlidersHorizontal}
          >
            <div className={`${styles.grid} ${styles.threeColumns}`}>
              <label className={styles.field}>
                <span>Área útil (m²)</span>
                <input
                  name="area"
                  type="number"
                  min="0"
                  placeholder="Ex.: 130"
                />
              </label>

              <label className={styles.field}>
                <span>Área do terreno (m²)</span>
                <input
                  name="landArea"
                  type="number"
                  min="0"
                  placeholder="Ex.: 250"
                />
              </label>

              <label className={styles.field}>
                <span>Estado do imóvel</span>
                <select name="condition" defaultValue="">
                  <option value="" disabled hidden>
                    Selecione
                  </option>
                  <option>Pronto para morar</option>
                  <option>Em construção</option>
                  <option>Precisa de reforma</option>
                </select>
              </label>

              <label className={styles.field}>
                <span>Quartos</span>
                <select name="bedrooms" defaultValue="">
                  <option value="" disabled hidden>
                    Selecione
                  </option>
                  <option>1</option>
                  <option>2</option>
                  <option>3</option>
                  <option>4</option>
                  <option>5</option>
                  <option>6+</option>
                </select>
              </label>

              <label className={styles.field}>
                <span>Suítes</span>
                <select name="suites" defaultValue="">
                  <option value="" disabled hidden>
                    Selecione
                  </option>
                  <option>0</option>
                  <option>1</option>
                  <option>2</option>
                  <option>3</option>
                  <option>4+</option>
                </select>
              </label>

              <label className={styles.field}>
                <span>Banheiros</span>
                <select name="bathrooms" defaultValue="">
                  <option value="" disabled hidden>
                    Selecione
                  </option>
                  <option>1</option>
                  <option>2</option>
                  <option>3</option>
                  <option>4+</option>
                </select>
              </label>

              <label className={styles.field}>
                <span>Vagas de garagem</span>
                <select name="parking" defaultValue="">
                  <option value="" disabled hidden>
                    Selecione
                  </option>
                  <option>0</option>
                  <option>1</option>
                  <option>2</option>
                  <option>3</option>
                  <option>4+</option>
                </select>
              </label>

              <fieldset className={`${styles.field} ${styles.full}`}>
                <legend>Situação do imóvel</legend>
                <div className={styles.inlineOptions}>
                  <label className={styles.checkbox}>
                    <input
                      type="radio"
                      name="occupancy"
                      value="vacant"
                      defaultChecked
                    />
                    Desocupado
                  </label>
                  <label className={styles.checkbox}>
                    <input type="radio" name="occupancy" value="occupied" />
                    Ocupado
                  </label>
                  <label className={styles.checkbox}>
                    <input type="checkbox" name="furnished" />
                    Mobiliado
                  </label>
                </div>
              </fieldset>
            </div>
          </FormSection>

          <FormSection
            id="valores"
            title="Valores"
            description="Informe o preço e os custos recorrentes, se houver."
            icon={CircleDollarSign}
          >
            <div className={`${styles.grid} ${styles.threeColumns}`}>
              <label className={styles.field}>
                <span>
                  {priceLabel} <em>*</em>
                </span>
                <input
                  name="price"
                  type="number"
                  min="0"
                  step="0.01"
                  inputMode="decimal"
                  placeholder="0,00"
                  required
                />
              </label>

              <label className={styles.field}>
                <span>Condomínio (R$ / mês)</span>
                <input
                  name="condominium"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0,00"
                />
              </label>

              <label className={styles.field}>
                <span>IPTU (R$ / ano)</span>
                <input
                  name="propertyTax"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0,00"
                />
              </label>

              <label className={`${styles.checkbox} ${styles.full}`}>
                <input type="checkbox" name="negotiable" />
                Aceito conversar sobre o valor
              </label>
            </div>
          </FormSection>

          <FormSection
            id="fotos"
            title="Fotos do imóvel"
            description="Mostre os ambientes com imagens claras e atuais."
            icon={Images}
          >
            <PhotoUploadField />
          </FormSection>

          <FormSection
            id="contato"
            title="Contato"
            description="Defina como as pessoas interessadas poderão falar com você."
            icon={UserRound}
          >
            <div className={styles.grid}>
              <label className={styles.field}>
                <span>
                  Nome de contato <em>*</em>
                </span>
                <input
                  name="contactName"
                  placeholder="Seu nome ou nome da imobiliária"
                  required
                />
              </label>

              <label className={styles.field}>
                <span>
                  E-mail <em>*</em>
                </span>
                <input
                  name="email"
                  type="email"
                  placeholder="voce@email.com"
                  required
                />
              </label>

              <label className={styles.field}>
                <span>
                  Celular / WhatsApp <em>*</em>
                </span>
                <input
                  name="phone"
                  type="tel"
                  placeholder="(88) 9 0000-0000"
                  required
                />
              </label>

              <label className={styles.field}>
                <span>Preferência de contato</span>
                <select name="contactPreference" defaultValue="WhatsApp">
                  <option>WhatsApp</option>
                  <option>Ligação</option>
                  <option>E-mail</option>
                </select>
              </label>

              <label className={`${styles.checkbox} ${styles.full}`}>
                <input
                  type="checkbox"
                  checked={useProfileContact}
                  onChange={(event) =>
                    setUseProfileContact(event.target.checked)
                  }
                />
                Usar os dados de contato do meu perfil Mora
              </label>

              {useProfileContact && (
                <p className={`${styles.help} ${styles.full}`}>
                  A integração para preencher esses dados a partir do perfil
                  será conectada depois.
                </p>
              )}
            </div>
          </FormSection>

          <div className={styles.formActions}>
            <div className={styles.actionsRight}>
              <button
                className={styles.button}
                type="button"
                onClick={() =>
                  showFeedback(
                    "A opção de salvar rascunho será conectada depois.",
                  )
                }
              >
                Salvar rascunho
              </button>

              <button
                className={`${styles.button} ${styles.primaryButton}`}
                type="submit"
              >
                Revisar anúncio
              </button>
            </div>
          </div>
        </form>

        <aside className={styles.sidebar}>
          <div className={styles.sideCard}>
            <h3>Informações do anúncio</h3>
            <nav className={styles.sideNav} aria-label="Seções do formulário">
              <a href="#dados">Dados do imóvel</a>
              <a href="#localizacao">Localização</a>
              <a href="#caracteristicas">Características</a>
              <a href="#valores">Valores</a>
              <a href="#fotos">Fotos</a>
              <a href="#contato">Contato</a>
            </nav>
          </div>

          <div className={`${styles.sideCard} ${styles.tip}`}>
            <h3>Dica do Mora</h3>
            <p>
              Preencha os detalhes com atenção e escolha boas fotos. Um anúncio
              completo ajuda as pessoas a conhecerem melhor o imóvel.
            </p>
          </div>
        </aside>
      </div>

      <p
        className={`${styles.toast} ${feedback ? styles.toastVisible : ""}`}
        role="status"
        aria-live="polite"
      >
        {feedback}
      </p>
    </div>
  );
}