<script lang="ts">
  import { sanitizeExternalUrl } from "../core/settingsDialog.ts";
  import type { AboutPanelProps } from "../core/svelteComponentProps.ts";
  import { formatVersionLabel } from "../core/titlebarLayout.ts";
  import Accordion from "./Accordion.svelte";
  import Card from "./Card.svelte";
  import Chip from "./Chip.svelte";
  import Icon from "./Icon.svelte";

  const {
    appName,
    version,
    description,
    license,
    licenseUrl,
    author,
    authorUrl,
    repositoryUrl,
    repositoryLabel = "リポジトリ",
    icon = "apps",
    iconSrc,
    iconAlt = "",
    licenses = [],
    releases = [],
    extraSection,
  }: AboutPanelProps = $props();

  const safeLicenseUrl = $derived(sanitizeExternalUrl(licenseUrl));
  const safeAuthorUrl = $derived(sanitizeExternalUrl(authorUrl));
  const safeRepoUrl = $derived(sanitizeExternalUrl(repositoryUrl));
  const versionLabel = $derived(formatVersionLabel(version));
</script>

<div class="aq-stack aq-gap-4">
  <Card variant="filled">
    <div class="aq-cluster aq-about-hero">
      {#if iconSrc}
        <img src={iconSrc} alt={iconAlt} class="aq-about-logo" />
      {:else}
        <div class="aq-about-icon-box">
          <Icon name={icon} size="1.85rem" />
        </div>
      {/if}

      <div class="aq-stack aq-about-head">
        <div class="aq-cluster">
          <h3 class="aq-about-appname">{appName}</h3>
          {#if versionLabel}
            <Chip label={versionLabel} tone="primary" />
          {/if}
        </div>
        {#if description}
          <p class="aq-muted aq-about-desc">
            {description}
          </p>
        {/if}
      </div>
    </div>

    {#if license || author || safeRepoUrl}
      <div class="aq-cluster aq-about-meta-links">
        {#if license}
          {#if safeLicenseUrl}
            <a
              href={safeLicenseUrl}
              target="_blank"
              rel="noopener noreferrer"
              class="aq-chip"
            >
              <Icon name="verified_user" size="0.95rem" />
              <span>ライセンス: {license}</span>
              <Icon name="open_in_new" size="0.85rem" />
            </a>
          {:else}
            <Chip label={`ライセンス: ${license}`} icon="verified_user" />
          {/if}
        {/if}

        {#if author}
          {#if safeAuthorUrl}
            <a
              href={safeAuthorUrl}
              target="_blank"
              rel="noopener noreferrer"
              class="aq-chip"
            >
              <span>開発: {author}</span>
              <Icon name="open_in_new" size="0.85rem" />
            </a>
          {:else}
            <Chip label={`開発: ${author}`} />
          {/if}
        {/if}

        {#if safeRepoUrl}
          <a
            href={safeRepoUrl}
            target="_blank"
            rel="noopener noreferrer"
            class="aq-chip"
          >
            <Icon name="code" size="0.95rem" />
            <span>{repositoryLabel}</span>
            <Icon name="open_in_new" size="0.85rem" />
          </a>
        {/if}
      </div>
    {/if}
  </Card>

  {#if extraSection}
    {@render extraSection()}
  {/if}

  {#if releases.length > 0}
    <section class="aq-stack aq-gap-2" aria-label="リリース履歴">
      <h3 class="aq-about-section-title">リリース履歴</h3>
      {#each releases as rel, idx (rel.version)}
        <Accordion
          title={`${formatVersionLabel(rel.version)}${rel.date ? ` (${rel.date})` : ""}`}
          icon="history"
          open={idx === 0}
        >
          <div class="aq-stack aq-gap-2">
            {#if rel.summary}
              <p class="aq-about-desc">{rel.summary}</p>
            {/if}

            {#if rel.groups && rel.groups.length > 0}
              {#each rel.groups as group (group.id ?? group.label)}
                {#if group.items.length > 0}
                  <div class="aq-stack aq-about-group">
                    <Chip
                      label={group.label}
                      icon={group.icon}
                      tone={group.tone ?? "secondary"}
                    />
                    <ul class="aq-about-list">
                      {#each group.items as item, itemIdx (`${group.label}-${itemIdx}`)}
                        <li>{item}</li>
                      {/each}
                    </ul>
                  </div>
                {/if}
              {/each}
            {/if}

            {#if rel.items && rel.items.length > 0}
              <ul class="aq-about-list">
                {#each rel.items as item, itemIdx (`${rel.version}-${itemIdx}`)}
                  <li>{item}</li>
                {/each}
              </ul>
            {/if}
          </div>
        </Accordion>
      {/each}
    </section>
  {/if}

  {#if licenses.length > 0}
    <Accordion
      title={`オープンソースライセンス (${licenses.length})`}
      icon="code"
    >
      <div class="aq-stack aq-gap-2">
        {#each licenses as item (item.name)}
          <Card variant="outlined">
            <div class="aq-cluster aq-about-license-head">
              <div class="aq-cluster">
                <strong>{item.name}</strong>
                {#if item.version}
                  <span class="aq-muted aq-mono aq-about-license-meta">
                    {formatVersionLabel(item.version)}
                  </span>
                {/if}
              </div>
              <Chip label={item.license} />
            </div>
            {#if item.copyright}
              <p class="aq-muted aq-about-license-meta">
                {item.copyright}
              </p>
            {/if}
            {#if sanitizeExternalUrl(item.url)}
              <a
                href={sanitizeExternalUrl(item.url)}
                target="_blank"
                rel="noopener noreferrer"
                class="aq-about-link"
              >
                {sanitizeExternalUrl(item.url)}
              </a>
            {/if}
          </Card>
        {/each}
      </div>
    </Accordion>
  {/if}
</div>
